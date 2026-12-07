import { randomUUID } from 'node:crypto';
import { access, mkdir, readFile, rename, unlink, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { cache } from 'react';
import { assignPostSlugs } from './blog';
import { cloudinaryEnabled, cloudinaryImageUrl, isCloudinaryImage, uploadCloudinaryImage } from './cloudinary';
import { defaultContent, fieldGroups, fieldLimits, imageFieldTypes, imageSource, ratings, uploadedImagePattern } from './content';
import { databaseEnabled, insertDatabaseContent, readDatabaseContent, updateDatabaseContent } from './neon';

const dataDirectory = path.resolve(/* turbopackIgnore: true */ process.env.CMS_DATA_DIR || 'data');
const contentFile = path.join(dataDirectory, 'content.json');
const imageDirectory = path.join(dataDirectory, 'media');
let pendingWrite = Promise.resolve();

function imagePath(key) {
  if (!uploadedImagePattern.test(key) || isCloudinaryImage(key)) return null;
  return path.join(imageDirectory, key);
}

export async function storeImage(bytes) {
  if (cloudinaryEnabled) {
    const key = `cld-${randomUUID()}.webp`;
    await uploadCloudinaryImage(key, bytes);
    return key;
  }
  const key = `${randomUUID()}.webp`;
  await mkdir(imageDirectory, { recursive: true });
  await writeFile(imagePath(key), bytes, { flag: 'wx' });
  return key;
}

export async function readImage(key) {
  const file = imagePath(key);
  if (!file) return null;
  try {
    return await readFile(file);
  } catch (error) {
    if (error.code === 'ENOENT') return null;
    throw error;
  }
}

function imageKeys(content) {
  const keys = fieldGroups.flatMap(({ key, list, fields }) => {
    const photoFields = fields.filter(([, , type]) => imageFieldTypes.includes(type));
    const rows = list ? content[key] : [content[key]];
    return rows.flatMap(row => photoFields.map(([field]) => row[field]).filter(value => uploadedImagePattern.test(value)));
  });
  return new Set(keys);
}

async function checkImage(key) {
  if (!isCloudinaryImage(key)) {
    await access(imagePath(key));
    return;
  }
  const url = cloudinaryImageUrl(key);
  if (!url) throw new Error('Cloudinary is required for this image.');
  const response = await fetch(url, { method: 'HEAD', cache: 'no-store', signal: AbortSignal.timeout(8_000) });
  if (!response.ok) throw new Error('The Cloudinary image is unavailable.');
}

function validWebsite(value) {
  if (!/^https?:\/\//i.test(value)) return false;
  try {
    const url = new URL(value);
    return ['https:', 'http:'].includes(url.protocol) && !url.username && !url.password;
  } catch {
    return false;
  }
}

function validDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(value);
  return Number.isFinite(date.valueOf()) && date.toISOString().startsWith(value);
}

export function validateContent(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) throw new Error('Invalid site content.');
  const content = {};
  for (const { key, label, list, fields, minimum = 1 } of fieldGroups) {
    const rows = list ? input[key] : [input[key]];
    if (!Array.isArray(rows) || rows.length < minimum || rows.length > 30) {
      throw new Error(`${label} must contain between ${minimum} and 30 entries.`);
    }
    const validated = rows.map((row, index) => {
      const values = {};
      for (const [field, name, type] of fields) {
        const value = typeof row?.[field] === 'string' ? row[field].trim() : '';
        const fieldLabel = `${label}${list ? ` (entry ${index + 1})` : ''} — ${name}`;
        const optional = ['optional-image', 'optional-text', 'optional-url', 'article', 'date', 'rating'].includes(type);
        if (imageFieldTypes.includes(type)) {
          const usable = type === 'logo' ? uploadedImagePattern.test(value) : Boolean(imageSource(value));
          if (!usable && !(optional && !value)) {
            throw new Error(`Select an available image for ${fieldLabel}.`);
          }
        } else if ((!value && !optional) || value.length > (fieldLimits[type] ?? 160)
          || (value && type === 'optional-url' && !validWebsite(value))
          || (value && type === 'date' && !validDate(value))
          || (value && type === 'rating' && !ratings.includes(value))) {
          throw new Error(`Enter a valid value for ${fieldLabel}.`);
        }
        values[field] = value;
      }
      return key === 'posts' ? { ...values, slug: row?.slug } : values;
    });
    content[key] = list ? validated : validated[0];
  }
  if (!/^\+[1-9][0-9 ()-]+$/.test(content.business.phone) || !/^[1-9]\d{7,14}$/.test(content.business.phone.replace(/\D/g, ''))) {
    throw new Error('Enter a phone number with its international country code, starting with +.');
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(content.business.email)) {
    throw new Error('Enter a valid business email address.');
  }
  return { ...content, posts: assignPostSlugs(content.posts) };
}

function validateSnapshot(saved) {
  if (!Number.isSafeInteger(saved.revision) || saved.revision < 1) throw new Error('Invalid CMS revision.');
  const optionalGroups = Object.fromEntries(fieldGroups.filter(group => group.minimum === 0)
    .map(({ key }) => [key, defaultContent[key]]));
  return { revision: saved.revision, content: validateContent({ ...optionalGroups, ...saved.content }) };
}

async function readLocalContent() {
  try {
    return validateSnapshot(JSON.parse(await readFile(contentFile, 'utf8')));
  } catch (error) {
    if (error.code === 'ENOENT') {
      return { revision: 0, content: { ...defaultContent, posts: assignPostSlugs(defaultContent.posts) } };
    }
    throw error;
  }
}

async function readContent() {
  const saved = databaseEnabled ? await readDatabaseContent() : null;
  return saved ? validateSnapshot(saved) : readLocalContent();
}

export const getContent = cache(readContent);

async function writeContent(input, revision) {
  const stored = databaseEnabled ? await readDatabaseContent() : null;
  const current = stored ? validateSnapshot(stored) : await readLocalContent();
  if (current.revision !== revision) return null;
  const saved = { revision: revision + 1, content: validateContent(input) };
  const previousImages = imageKeys(current.content);
  await Promise.all([...imageKeys(saved.content)].filter(key => !previousImages.has(key)).map(checkImage));

  if (databaseEnabled) {
    const published = stored
      ? await updateDatabaseContent(saved, revision)
      : await insertDatabaseContent(saved);
    return published ? saved : null;
  }

  await mkdir(dataDirectory, { recursive: true });
  const temporary = path.join(dataDirectory, `${randomUUID()}.tmp`);
  try {
    await writeFile(temporary, JSON.stringify(saved, null, 2), { flag: 'wx' });
    await rename(temporary, contentFile);
  } finally {
    await unlink(temporary).catch(() => {});
  }
  return saved;
}

export function saveContent(input, revision) {
  if (databaseEnabled) return writeContent(input, revision);
  const operation = pendingWrite.then(() => writeContent(input, revision));
  pendingWrite = operation.catch(() => {});
  return operation;
}
