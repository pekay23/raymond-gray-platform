import { PrismaClient } from "@/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import "@/lib/env";

const globalForPrisma = global as unknown as {
  prismaFinal2: PrismaClient | undefined;
};

// Primary DB is Neon Postgres
function buildAdapter() {
  const urlString = process.env.DATABASE_URL;
  if (!urlString) throw new Error("DATABASE_URL is missing");
  const u = new URL(urlString);
  u.searchParams.delete("sslmode");
  u.searchParams.delete("channel_binding");
  return new PrismaPg({ connectionString: u.toString(), ssl: { rejectUnauthorized: false } });
}

// Secondary DB is Supabase for Dual-Writes
function buildSecondaryAdapter() {
  const urlString = process.env.SECONDARY_DATABASE_URL;
  if (!urlString) return null;
  const u = new URL(urlString);
  u.searchParams.delete("sslmode");
  u.searchParams.delete("channel_binding");
  return new PrismaPg({ connectionString: u.toString(), ssl: { rejectUnauthorized: false } });
}

const primaryClient = new PrismaClient({ adapter: buildAdapter() });
const secondaryAdapter = buildSecondaryAdapter();
const secondaryClient = secondaryAdapter ? new PrismaClient({ adapter: secondaryAdapter }) : null;

// Dual-write extension
const extendedPrisma = primaryClient.$extends({
  query: {
    $allModels: {
      async $allOperations({ operation, model, args, query }) {
        const result = await query(args);

        if (secondaryClient) {
          const isMutation = ["create", "update", "upsert", "delete", "createMany", "updateMany", "deleteMany"].includes(operation);
          
          if (isMutation) {
            let secondaryArgs = { ...args };
            
            // Inject primary key to guarantee ID sync
            if (operation === "create" && result && typeof result === "object" && "id" in result) {
              const resObj = result as { id: string | number };
              const argsData = (args as { data?: Record<string, unknown> }).data || {};
              secondaryArgs = {
                ...args,
                data: {
                  ...argsData,
                  id: resObj.id
                }
              } as typeof args;
            }

            // Fire and forget, silently catch errors as requested
            type ModelOperation = (args: unknown) => Promise<unknown>;
            const secClientModel = (secondaryClient as unknown as Record<string, Record<string, ModelOperation>>)[model];
            if (secClientModel && typeof secClientModel[operation] === "function") {
              secClientModel[operation](secondaryArgs).catch((e: Error) => {
                console.error(`[DualWrite] Failed to ${operation} on secondary database for model ${model}:`, e.message);
              });
            }
          }
        }
        
        return result;
      }
    }
  }
}) as unknown as PrismaClient;

export const prisma = globalForPrisma.prismaFinal2 ?? extendedPrisma;

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prismaFinal2 = extendedPrisma;
}
