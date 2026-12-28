// Read-only export. Supply an explicitly authorised database URL and an external output path.
import pg from "pg";
import { open, realpath } from "node:fs/promises";
import { dirname, resolve, sep } from "node:path";

async function main() {
  const url = process.env.VEHICLE_LEGACY_EXPORT_DATABASE_URL;
  const output = process.argv[2];
  if (!url || !output || !process.argv.includes("--write"))
    throw new Error("Set VEHICLE_LEGACY_EXPORT_DATABASE_URL and provide an external output path with --write.");
  const destination = resolve(output);
  const parent = await realpath(dirname(destination));
  const repo = await realpath(process.cwd());
  if (parent === repo || parent.startsWith(repo + sep)) throw new Error("Export must be outside the repository.");
  const pool = new pg.Pool({ connectionString: url, max: 1, connectionTimeoutMillis: 5000 });
  const client = await pool.connect();
  let file: Awaited<ReturnType<typeof open>> | undefined;
  try {
    await client.query("BEGIN ISOLATION LEVEL REPEATABLE READ READ ONLY");
    await client.query("SET LOCAL statement_timeout = '60s'");
    let count = 0;
    const query = `SELECT id, "jobId", "createdAt", "updatedAt", "fullName", "whatsappNumber", email,
      location, latitude, longitude, "vehicleMake", "vehicleModel", "regNumber", odometer, "serviceType",
      description, "preferredDate", "bookingOption", "photoUrls", status, "technicianId", "quotedAmount",
      "approvedAmount", "invoiceNo", "paymentStatus", notes, "reportedFacts", "clientRequestId",
      (SELECT json_build_object('state', t.state, 'vmmsRequestId', t."vmmsRequestId", 'deliveredAt', t."deliveredAt")
       FROM "VehicleBookingTransfer" t WHERE t."bookingId" = b.id) AS transfer
      FROM "VehicleBooking" b ORDER BY b."createdAt", b.id LIMIT 500 OFFSET $1`;
    file = await open(destination, "wx", 0o600);
    for (;;) {
      const rows = await client.query(query, [count]);
      if (!rows.rows.length) break;
      for (const r of rows.rows) {
      const snapshot = {
        schemaVersion: 1, sourceSystem: "raymond-gray-platform", sourceId: r.id, bookingReference: r.jobId,
        createdAt: new Date(r.createdAt).toISOString(), updatedAt: new Date(r.updatedAt).toISOString(),
        customer: { name: r.fullName, phone: r.whatsappNumber, email: r.email },
        vehicle: { make: r.vehicleMake, model: r.vehicleModel, registration: r.regNumber, odometer: r.odometer },
        request: { serviceType: r.serviceType, description: r.description, location: r.location,
          preferredDate: r.preferredDate, bookingOption: r.bookingOption, photoReferences: r.photoUrls,
          latitude: r.latitude, longitude: r.longitude },
        legacy: { status: r.status, technicianReference: r.technicianId,
          quotedAmount: r.quotedAmount == null ? null : String(r.quotedAmount),
          approvedAmount: r.approvedAmount == null ? null : String(r.approvedAmount),
          invoiceNumber: r.invoiceNo, paymentStatus: r.paymentStatus, notes: r.notes,
          reportedFacts: r.reportedFacts, clientRequestId: r.clientRequestId, transfer: r.transfer },
      };
      await file.writeFile(JSON.stringify(snapshot) + "\n");
      }
      count += rows.rows.length;
    }
    await file.sync();
    await client.query("COMMIT");
    console.log(`Exported ${count} historical vehicle bookings. Protect the output as confidential.`);
  } catch (error) {
    await client.query("ROLLBACK").catch(() => {});
    throw error;
  } finally {
    await file?.close();
    client.release();
    await pool.end();
  }
}
main().catch(() => { console.error("Export failed. Check configuration and any partial output before retrying."); process.exitCode = 1; });
