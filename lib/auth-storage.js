import { randomUUID } from 'node:crypto';
import { mkdir, readFile, rename, unlink, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { databaseEnabled, readDatabasePassword, updateDatabasePassword } from './neon';

const dataDirectory = path.resolve(/* turbopackIgnore: true */ process.env.CMS_DATA_DIR || 'data');
const passwordFile = path.join(dataDirectory, 'admin-password');
let pendingWrite = Promise.resolve();

export async function readPasswordHash() {
  if (databaseEnabled) {
    try {
      return await readDatabasePassword();
    } catch (error) {
      // An existing installation can still sign in while the additive migration is pending.
      if (error.code === 'P2021') return null;
      throw error;
    }
  }

  try {
    return await readFile(passwordFile, 'utf8');
  } catch (error) {
    if (error.code === 'ENOENT') return null;
    throw error;
  }
}

export function savePasswordHash(expectedHash, passwordHash) {
  if (databaseEnabled) return updateDatabasePassword(expectedHash, passwordHash);

  const write = pendingWrite.then(async () => {
    if (await readPasswordHash() !== expectedHash) return false;
    await mkdir(dataDirectory, { recursive: true });
    const temporary = path.join(dataDirectory, `${randomUUID()}.tmp`);
    try {
      await writeFile(temporary, passwordHash, { flag: 'wx', mode: 0o600 });
      await rename(temporary, passwordFile);
      return true;
    } finally {
      await unlink(temporary).catch(() => {});
    }
  });
  pendingWrite = write.catch(() => {});
  return write;
}
