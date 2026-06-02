import { prisma } from "@/lib/prisma";

async function main() {
  console.log("Checking for disabled Row Level Security (RLS)...");

  try {
    const tables = await prisma.$queryRaw<Array<{ tablename: string }>>`
      SELECT tablename 
      FROM pg_tables 
      WHERE schemaname = 'public' AND rowsecurity = false;
    `;

    // Filter out Prisma's internal migrations table if it exists
    const appTables = tables.filter(t => t.tablename !== '_prisma_migrations');

    if (appTables.length === 0) {
      console.log("✅ All public tables have RLS enabled.");
      return;
    }

    console.warn("⚠️  WARNING: The following tables do not have RLS enabled:");
    for (const table of appTables) {
      console.warn(`  - ${table.tablename}`);
    }
    
    console.log("\nTo fix this, run the following SQL in Supabase:");
    for (const table of appTables) {
      console.log(`ALTER TABLE "public"."${table.tablename}" ENABLE ROW LEVEL SECURITY;`);
    }

    process.exit(1);
  } catch (error) {
    console.error("Failed to check RLS:", error);
    process.exit(1);
  }
}

main();
