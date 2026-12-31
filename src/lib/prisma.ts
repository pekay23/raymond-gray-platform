import type { PrismaClient } from "@prisma/client";
// eslint-disable-next-line @typescript-eslint/no-require-imports -- OpenNext/Workerd and Node use the same lazy adapter selection.
const runtime: typeof import("@prisma/client") = process.env.BUILD_FOR_CLOUDFLARE === "1" ? require("@prisma/client/edge") : require("@prisma/client");
import { PrismaPg } from "@prisma/adapter-pg";
import { SUPABASE_PRODUCTION_ROOT_CA } from "./supabase-root-ca";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import "@/lib/env";
import { isCloudflareRuntime, requestResource, registerRequestTask } from "@/lib/cloudflare-request-scope";

const globalForPrisma = global as unknown as {
  prismaFinal2: PrismaClient | undefined;
};

// Primary DB is Neon Postgres
function buildAdapter() {
  if (process.env.RG_STAGE_RELEASE_MODE === "marketing-readonly") throw new Error("Database access disabled in protected marketing-only stage");
  if(isCloudflareRuntime() && process.env.RG_PLATFORM_DB_MODE==="hyperdrive") {
    if(process.env.RG_PLATFORM_FIXTURE_SCHEMA || process.env.DATABASE_URL || process.env.SECONDARY_DATABASE_URL || process.env.RG_PLATFORM_HYPERDRIVE_ORIGIN!=="db.xtvnduxnnrydafxlxmur.supabase.co:5432/postgres")throw new Error("Wrong production Hyperdrive scope");
    const {env}=getCloudflareContext();
    const binding=(env as unknown as {PLATFORM_DB?:{connectionString:string}}).PLATFORM_DB;
    if(!binding?.connectionString)throw new Error("Production Hyperdrive binding missing");
    // Origin TLS/hostname verification and cache-disabled pooling are enforced by the exact Hyperdrive configuration.
    return new PrismaPg({connectionString:binding.connectionString,max:2});
  }
  const urlString = process.env.DATABASE_URL;
  if (!urlString) throw new Error("DATABASE_URL is missing");
  const u = new URL(urlString);
  if (isCloudflareRuntime()) {
    if (u.protocol !== "postgresql:" && u.protocol !== "postgres:") throw new Error("Cloudflare PostgreSQL URL required");
    u.searchParams.set("sslmode", "verify-full");
    const fixtureSchema=process.env.RG_PLATFORM_FIXTURE_SCHEMA;
    if(fixtureSchema) {
      if(fixtureSchema!=="cloudflare_migration_fixture" || u.hostname!=="ep-muddy-morning-ah530x58.c-3.us-east-1.aws.neon.tech" || u.username!=="rg_platform_cloudflare_fixture" || u.pathname!=="/neondb" || process.env.SECONDARY_DATABASE_URL || u.searchParams.has("options") || u.searchParams.has("schema")) throw new Error("Platform isolated fixture database guard rejected configuration");
      return new PrismaPg({ connectionString:u.toString(), options:"-c search_path=cloudflare_migration_fixture", ssl:{rejectUnauthorized:true} }, {schema:fixtureSchema});
    }
    if (u.hostname === "aws-0-eu-west-3.pooler.supabase.com") {
      if(u.username!=="postgres.xtvnduxnnrydafxlxmur" || u.pathname!=="/postgres" || (u.port && u.port!=="5432")) throw new Error("Wrong Supabase production database target");
      u.searchParams.delete("sslmode");
      return new PrismaPg({connectionString:u.toString(),ssl:{rejectUnauthorized:true,ca:SUPABASE_PRODUCTION_ROOT_CA},max:2});
    }
    return new PrismaPg({ connectionString: u.toString(), ssl: { rejectUnauthorized: true } });
  }
  u.searchParams.delete("sslmode");
  u.searchParams.delete("channel_binding");
  if (u.hostname === "127.0.0.1" || u.hostname === "localhost") {
    return new PrismaPg({ connectionString: u.toString(), ssl: false });
  }
  return new PrismaPg({ connectionString: u.toString(), ssl: { rejectUnauthorized: false } });
}

// Secondary DB is Supabase for Dual-Writes
function buildSecondaryAdapter() {
  const urlString = process.env.SECONDARY_DATABASE_URL;
  if (!urlString) return null;
  const u = new URL(urlString);
  if (isCloudflareRuntime()) {
    if (u.protocol !== "postgresql:" && u.protocol !== "postgres:") throw new Error("Cloudflare PostgreSQL URL required");
    u.searchParams.set("sslmode", "verify-full");
    return new PrismaPg({ connectionString: u.toString(), ssl: { rejectUnauthorized: true } });
  }
  u.searchParams.delete("sslmode");
  u.searchParams.delete("channel_binding");
  return new PrismaPg({ connectionString: u.toString(), ssl: { rejectUnauthorized: false } });
}

function createPrismaResource() {
const primaryClient = new runtime.PrismaClient({ adapter: buildAdapter() });
const secondaryAdapter = buildSecondaryAdapter();
const secondaryClient = secondaryAdapter ? new runtime.PrismaClient({ adapter: secondaryAdapter }) : null;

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
              const task = secClientModel[operation](secondaryArgs).catch((e: Error) => {
                console.error(`[DualWrite] Failed to ${operation} on secondary database for model ${model}:`, e.message);
              });
              if (isCloudflareRuntime()) registerRequestTask(task);
            }
          }
        }
        
        return result;
      }
    }
  }
}) as unknown as PrismaClient;

return { client: extendedPrisma, close: async () => { await Promise.allSettled([primaryClient.$disconnect(), ...(secondaryClient ? [secondaryClient.$disconnect()] : [])]); } };
}

let nodeClient: PrismaClient | undefined;
function activePrisma() {
  if (isCloudflareRuntime()) return requestResource("platform-prisma", createPrismaResource, resource => resource.close()).client;
  if (nodeClient) return nodeClient;
  nodeClient = globalForPrisma.prismaFinal2 ?? createPrismaResource().client;
  if (process.env.NODE_ENV !== "production") globalForPrisma.prismaFinal2 = nodeClient;
  return nodeClient;
}

// Existing callers retain Prisma's typed API; no Worker connection is created at module load.
export const prisma = new Proxy({} as PrismaClient, {
  get(_target, property) {
    const client = activePrisma();
    const value = Reflect.get(client, property, client);
    return typeof value === "function" ? value.bind(client) : value;
  },
});
