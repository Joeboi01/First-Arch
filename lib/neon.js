import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../generated/prisma/client';

const connectionString = process.env.DATABASE_URL?.trim();
export const databaseEnabled = Boolean(connectionString);
let client;

function database() {
  if (!client) {
    client = globalThis.firstArchPrisma ?? new PrismaClient({
      adapter: new PrismaPg({ connectionString }),
    });
    if (process.env.NODE_ENV !== 'production') globalThis.firstArchPrisma = client;
  }
  return client;
}

export async function readDatabaseContent() {
  return database().cmsContent.findUnique({
    where: { singleton: true },
    select: { revision: true, content: true },
  });
}

export async function insertDatabaseContent({ revision, content }) {
  const { count } = await database().cmsContent.createMany({
    data: { singleton: true, revision, content },
    skipDuplicates: true,
  });
  return count === 1;
}

export async function updateDatabaseContent({ revision, content }, expectedRevision) {
  const { count } = await database().cmsContent.updateMany({
    where: { singleton: true, revision: expectedRevision },
    data: { revision, content },
  });
  return count === 1;
}

export async function readDatabasePassword() {
  const saved = await database().cmsAuth.findUnique({
    where: { singleton: true },
    select: { passwordHash: true },
  });
  return saved?.passwordHash ?? null;
}

export async function updateDatabasePassword(expectedHash, passwordHash) {
  const auth = database().cmsAuth;
  const { count } = expectedHash === null
    ? await auth.createMany({ data: { singleton: true, passwordHash }, skipDuplicates: true })
    : await auth.updateMany({ where: { singleton: true, passwordHash: expectedHash }, data: { passwordHash } });
  return count === 1;
}
