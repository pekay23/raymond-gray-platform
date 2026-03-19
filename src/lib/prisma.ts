import { PrismaClient } from "@/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import "@/lib/env";

const globalForPrisma = global as unknown as {
  prisma: PrismaClient | undefined;
};

// PrismaPg in v7 can take a connection string object directly or a pool
const rawConnectionString = process.env.DATABASE_URL as string;
const connectionString = rawConnectionString.includes("sslmode=")
  ? rawConnectionString
  : rawConnectionString.includes("?")
  ? `${rawConnectionString}&sslmode=require`
  : `${rawConnectionString}?sslmode=require`;

const adapter = new PrismaPg({ 
  connectionString
});

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({ adapter });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}