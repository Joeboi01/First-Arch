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
  return client.cmsContent;
}

export async function readDatabaseContent() {
  return database().findUnique({
    where: { singleton: true },
    select: { revision: true, content: true },
  });
}

export async function insertDatabaseContent({ revision, content }) {
  const { count } = await database().createMany({
    data: { singleton: true, revision, content },
    skipDuplicates: true,
  });
  return count === 1;
}

export async function updateDatabaseContent({ revision, content }, expectedRevision) {
  const { count } = await database().updateMany({
    where: { singleton: true, revision: expectedRevision },
    data: { revision, content },
  });
  return count === 1;
}
