import "server-only";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/generated/prisma/client";

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

function client(): PrismaClient {
  if (globalForPrisma.prisma) return globalForPrisma.prisma;
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error("DATABASE_URL is not set");
  }
  const c = new PrismaClient({ adapter: new PrismaPg({ connectionString }) });
  // Reused across hot reloads in development and across requests in production.
  globalForPrisma.prisma = c;
  return c;
}

/**
 * Lazily created Prisma client. Creating it on first use (not at import) lets
 * `next build` run without a database, for example inside `docker build`.
 */
export const db = new Proxy({} as PrismaClient, {
  get(_target, prop) {
    const c = client();
    const value = Reflect.get(c, prop, c);
    return typeof value === "function" ? value.bind(c) : value;
  },
});
