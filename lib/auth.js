import { createHash, createHmac, randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
import { cookies, headers } from 'next/headers';
import { readPasswordHash, savePasswordHash } from './auth-storage';

const cookieName = 'first_arch_cms';
const sessionLength = 8 * 60 * 60;
const attemptWindow = 10 * 60 * 1000;
const deriveKey = promisify(scrypt);
const scryptOptions = { N: 2 ** 15, r: 8, p: 3, maxmem: 64 * 1024 * 1024 };
const passwordHashPattern = /^scrypt-v1\$([a-f0-9]{32})\$([a-f0-9]{128})$/;
let attempts = { resetsAt: 0, count: 0 };

export function cmsConfigured() {
  return (process.env.CMS_PASSWORD?.length ?? 0) >= 12 && (process.env.CMS_SESSION_SECRET?.length ?? 0) >= 32;
}

const digest = (value) => createHash('sha256').update(value).digest();
const sign = (value, passwordHash) => createHmac('sha256', process.env.CMS_SESSION_SECRET)
  .update(value).update(digest(passwordHash ?? process.env.CMS_PASSWORD)).digest('hex');

async function readSession() {
  if (!cmsConfigured()) return null;
  const value = (await cookies()).get(cookieName)?.value || '';
  const match = /^(\d{10}\.[a-f0-9]{32})\.([a-f0-9]{64})$/.exec(value);
  if (!match || Number(match[1].split('.')[0]) <= Date.now() / 1000) return null;
  const passwordHash = await readPasswordHash();
  return timingSafeEqual(Buffer.from(sign(match[1], passwordHash), 'hex'), Buffer.from(match[2], 'hex'))
    ? { passwordHash }
    : null;
}

export async function hasSession() {
  return Boolean(await readSession());
}

function takeAttempt() {
  const now = Date.now();
  if (attempts.resetsAt < now) attempts = { resetsAt: now + attemptWindow, count: 0 };
  if (attempts.count >= 10) return false;
  attempts.count++;
  return true;
}

async function verifyPassword(password, passwordHash) {
  if (typeof password !== 'string' || password.length > 512) return false;
  if (passwordHash === null) {
    return timingSafeEqual(digest(password), digest(process.env.CMS_PASSWORD));
  }
  const match = passwordHashPattern.exec(passwordHash);
  if (!match) throw new Error('Invalid stored admin password hash');
  const actual = await deriveKey(password, Buffer.from(match[1], 'hex'), 64, scryptOptions);
  return timingSafeEqual(actual, Buffer.from(match[2], 'hex'));
}

async function writeSession(passwordHash) {
  const payload = `${Math.floor(Date.now() / 1000) + sessionLength}.${randomBytes(16).toString('hex')}`;
  const host = (await headers()).get('host') || '';
  const localHost = /^(localhost|127\.0\.0\.1|\[::1\])(?::\d+)?$/.test(host);
  (await cookies()).set(cookieName, `${payload}.${sign(payload, passwordHash)}`, {
    httpOnly: true, secure: !localHost, sameSite: 'strict', path: '/admin', maxAge: sessionLength,
  });
}

export async function openSession(password) {
  if (!cmsConfigured()) return 'Set the CMS environment variables to enable sign-in.';
  if (!takeAttempt()) return 'Too many password attempts. Try again in 10 minutes.';
  const passwordHash = await readPasswordHash();
  if (!await verifyPassword(password, passwordHash)) return 'The password is incorrect.';
  attempts.count = 0;
  await writeSession(passwordHash);
  return null;
}

export async function rotatePassword(currentPassword, newPassword, confirmation) {
  const session = await readSession();
  if (!session) return 'Your session expired. Reload the page and sign in again.';
  if (typeof newPassword !== 'string' || newPassword.length < 12 || newPassword.length > 512 || !newPassword.trim()) {
    return 'Enter a new password of 12 to 512 characters.';
  }
  if (newPassword !== confirmation) return 'The new passwords do not match.';
  if (newPassword === currentPassword) return 'Choose a password different from your current password.';
  if (!takeAttempt()) return 'Too many password attempts. Try again in 10 minutes.';
  if (!await verifyPassword(currentPassword, session.passwordHash)) return 'The current password is incorrect.';
  attempts.count = 0;

  const salt = randomBytes(16);
  const key = await deriveKey(newPassword, salt, 64, scryptOptions);
  const passwordHash = `scrypt-v1$${salt.toString('hex')}$${key.toString('hex')}`;
  if (!await savePasswordHash(session.passwordHash, passwordHash)) {
    return 'The password was changed in another session. Reload the page and sign in again.';
  }
  await writeSession(passwordHash);
  return null;
}

export async function closeSession() {
  (await cookies()).set(cookieName, '', { path: '/admin', maxAge: 0, httpOnly: true, sameSite: 'strict' });
}
