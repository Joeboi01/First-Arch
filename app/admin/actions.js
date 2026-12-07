'use server';

import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import sharp from 'sharp';
import { closeSession, hasSession, openSession, rotatePassword } from '../../lib/auth';
import { imageUploadLimit } from '../../lib/content';
import { saveContent, storeImage, validateContent } from '../../lib/storage';

export async function login(_state, form) {
  let error;
  try {
    error = await openSession(form.get('password'));
  } catch {
    return { error: 'Sign-in is temporarily unavailable. Try again shortly.' };
  }
  if (error) return { error };
  redirect('/admin');
}

export async function changePassword(_state, form) {
  try {
    const error = await rotatePassword(form.get('currentPassword'), form.get('newPassword'), form.get('confirmation'));
    return error ? { error } : { message: 'Password changed. Other admin sessions have been signed out.' };
  } catch (error) {
    if (error.code === 'P2021') return { error: 'Apply the latest CMS database migration to enable password changes.' };
    return { error: 'Could not confirm the password change. If you were signed out, try signing in with your new password.' };
  }
}

export async function logout() {
  await closeSession();
  redirect('/admin');
}

export async function uploadImage(form) {
  if (!await hasSession()) return { error: 'Your session expired. Reload the page and sign in again.' };
  const photo = form.get('photo');
  if (!(photo instanceof File) || photo.size === 0 || photo.size > imageUploadLimit) {
    return { error: 'Choose a PNG, JPEG or WebP image up to 3 MB.' };
  }
  let bytes;
  try {
    const image = sharp(Buffer.from(await photo.arrayBuffer()), { limitInputPixels: 24_000_000 });
    const { format, pages } = await image.metadata();
    if (!['png', 'jpeg', 'webp'].includes(format) || pages > 1) {
      return { error: 'Choose a still PNG, JPEG or WebP image.' };
    }
    bytes = await image.rotate().resize(1600, 1600, { fit: 'inside', withoutEnlargement: true })
      .webp({ quality: 90 }).toBuffer();
  } catch {
    return { error: 'This image could not be read. Try a different file.' };
  }
  try {
    return { key: await storeImage(bytes) };
  } catch (error) {
    console.error('CMS image upload failed', error);
    return { error: 'The image could not be saved. Check CMS storage and try again.' };
  }
}

export async function publish(state, form) {
  if (!await hasSession()) return { ...state, error: 'Your session expired. Reload the page and sign in again.' };
  const input = form.get('content');
  let content;
  try {
    if (typeof input !== 'string' || input.length > 900_000) throw new Error('The content is too large.');
    content = validateContent(JSON.parse(input));
  } catch (error) {
    return { ...state, error: error.message };
  }
  const revision = Number(form.get('revision'));
  if (!Number.isSafeInteger(revision) || revision < 0) return { ...state, error: 'Reload the editor before publishing.' };
  let saved;
  try {
    saved = await saveContent(content, revision);
  } catch (error) {
    console.error('CMS publish failed', error);
    return { ...state, error: 'Publishing failed. Check the CMS storage and try again.' };
  }
  if (!saved) return { ...state, error: 'Someone published a newer version. Reload the editor before publishing again.' };
  revalidatePath('/');
  revalidatePath('/blog/[slug]', 'page');
  return { revision: saved.revision, postSlugs: saved.content.posts.map(post => post.slug), message: 'Changes published.' };
}
