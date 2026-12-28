// Disposable loopback-only PostgreSQL fixture. Never point this at production.
import pg from "pg";
import { randomUUID } from "node:crypto";
import { mkdtemp, readFile, unlink, rmdir, stat } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { execFile } from "node:child_process";
import { promisify } from "node:util";

async function main() {
  const base = process.env.LEGACY_EXPORT_FIXTURE_ADMIN_URL;
  if (!base) throw new Error("Set a disposable loopback fixture URL.");
  const url = new URL(base);
  if (!["127.0.0.1", "localhost"].includes(url.hostname) || url.port !== "55442")
    throw new Error("Only the isolated loopback fixture on port 55442 is supported.");
  const name = "rg_legacy_export_" + randomUUID().replaceAll("-", "");
  const admin = new pg.Pool({ connectionString: base });
  const target = new URL(base); target.pathname = "/" + name;
  const directory = await mkdtemp(join(tmpdir(), "rg-legacy-export-"));
  const output = join(directory, "bookings.jsonl");
  let created = false, pool: pg.Pool | undefined;
  try {
    await admin.query('CREATE DATABASE "' + name + '"'); created = true;
    pool = new pg.Pool({ connectionString: target.toString() });
    await pool.query(`CREATE TABLE "VehicleBooking" (
      id text,"jobId" text,"createdAt" timestamptz,"updatedAt" timestamptz,"fullName" text,
      "whatsappNumber" text,email text,location text,latitude float8,longitude float8,"vehicleMake" text,"vehicleModel" text,
      "regNumber" text,odometer text,"serviceType" text,description text,"preferredDate" text,"bookingOption" text,
      "photoUrls" text[],status text,"technicianId" text,"quotedAmount" float8,"approvedAmount" float8,
      "invoiceNo" text,"paymentStatus" text,notes text,"reportedFacts" jsonb,"clientRequestId" text);
      CREATE TABLE "VehicleBookingTransfer" ("bookingId" text,state text,"vmmsRequestId" text,"deliveredAt" timestamptz);
      INSERT INTO "VehicleBooking" (id,"jobId","createdAt","updatedAt","fullName","whatsappNumber",location,
      "vehicleMake","vehicleModel","regNumber","serviceType",description,"photoUrls",status)
      VALUES ('synthetic-id','RGV-00001',now(),now(),'Synthetic','000','Fixture','Test','Test','TEST','A1','Fixture',ARRAY[]::text[],'PAID')`);
    await promisify(execFile)(process.execPath, ["scripts/export-legacy-vehicle-bookings.ts", output, "--write"], {
      env: { ...process.env, VEHICLE_LEGACY_EXPORT_DATABASE_URL: target.toString() }
    });
    const record = JSON.parse(await readFile(output, "utf8"));
    if (record.bookingReference !== "RGV-00001" || record.legacy.status !== "PAID" ||
        ((await stat(output)).mode & 0o777) !== 0o600) throw new Error("Unexpected export.");
    console.log("Historical export fixture passed.");
  } finally {
    await pool?.end();
    if (created) await admin.query('DROP DATABASE "' + name + '"');
    await admin.end();
    await unlink(output).catch(() => {});
    await rmdir(directory);
  }
}
main().catch(() => { console.error("Historical export fixture failed."); process.exitCode = 1; });
