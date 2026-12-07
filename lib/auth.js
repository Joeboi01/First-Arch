import { createHash, createHmac, randomBytes, timingSafeEqual } from 'node:crypto';
import { cookies, headers } from 'next/headers';

const cookieName = 'first_arch_cms';
const sessionLength = 8 * 60 * 60;
const attemptWindow = 10 * 60 * 1000;
let attempts = { resetsAt: 0, count: 0 };

export function cmsConfigured() {
  return (process.env.CMS_PASSWORD?.length ?? 0) >= 12 && (process.env.CMS_SESSION_SECRET?.length ?? 0) >= 32;
}

const digest = (value) => createHash('sha256').update(value).digest();
const sign = (value) => createHmac('sha256', process.env.CMS_SESSION_SECRET).update(value).update(digest(process.env.CMS_PASSWORD)).digest('hex');

export async function hasSession() {
  if (!cmsConfigured()) return false;
  const value = (await cookies()).get(cookieName)?.value || '';
  const match = /^(\d{10}\.[a-f0-9]{32})\.([a-f0-9]{64})$/.exec(value);
  if (!match || Number(match[1].split('.')[0]) <= Date.now() / 1000) return false;
  return timingSafeEqual(Buffer.from(sign(match[1]), 'hex'), Buffer.from(match[2], 'hex'));
}

export async function openSession(password) {
  if (!cmsConfigured()) return 'Set the CMS environment variables to enable sign-in.';
  const now = Date.now();
  if (attempts.resetsAt < now) attempts = { resetsAt: now + attemptWindow, count: 0 };
  if (attempts.count >= 10) return 'Too many sign-in attempts. Try again in 10 minutes.';
  if (typeof password !== 'string' || password.length > 512 || !timingSafeEqual(digest(password), digest(process.env.CMS_PASSWORD))) {
    attempts.count++;
    return 'The password is incorrect.';
  }
  attempts.count = 0;
  const payload = `${Math.floor(now / 1000) + sessionLength}.${randomBytes(16).toString('hex')}`;
  const host = (await headers()).get('host') || '';
  const localHost = /^(localhost|127\.0\.0\.1|\[::1\])(?::\d+)?$/.test(host);
  (await cookies()).set(cookieName, `${payload}.${sign(payload)}`, {
    httpOnly: true, secure: !localHost, sameSite: 'strict', path: '/admin', maxAge: sessionLength,
  });
  return null;
}

export async function closeSession() {
  (await cookies()).set(cookieName, '', { path: '/admin', maxAge: 0, httpOnly: true, sameSite: 'strict' });
}
