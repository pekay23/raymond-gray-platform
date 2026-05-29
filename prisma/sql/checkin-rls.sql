-- Deny-by-default RLS for the CheckIn table (server-side Prisma connects as the
-- postgres role and bypasses RLS; this blocks direct anon/authenticated access).
ALTER TABLE "CheckIn" ENABLE ROW LEVEL SECURITY;
