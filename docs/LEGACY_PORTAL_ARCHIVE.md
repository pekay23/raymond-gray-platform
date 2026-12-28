# Legacy platform portal archive

The former portal, sign-in pages and legacy API routes are preserved under `archive/legacy-platform/` and excluded from the active Next.js application, typecheck and lint. Shared components and services remain available for current integrations and historical reference.

The corporate site remains public. Its Portal link opens https://vmms.raymond-gray.org/. Legacy sign-in, administrator, staff, technician, client and shared portal page requests redirect there. Legacy APIs are denied at the platform boundary. The public vehicle booking, tracking and pricing endpoints remain available. Historical source code and database records are retained.

## Ownership

VMMS owns vehicle operations and its vehicle-specific HR and client billing roles. The corporate platform no longer provides a working portal for these functions. Estate operations are reserved for a future dedicated service. A future shared HR or billing service can be connected through scoped APIs if needed.

## Optional historical vehicle records

The owner confirmed a fresh start with no current production data. No legacy export or transfer is required. Enter new records in VMMS manually or through the [fresh CSV guide](../../raymond-gray-vmms/docs/import/greenfield/v1/README.md) in the adjacent project. The export process below is retained for optional future use.

The platform provides a read-only export script, `scripts/export-legacy-vehicle-bookings.ts`. VMMS provides a restricted Historical vehicle bookings screen and an immutable archive with independent review. The original booking reference and source ID are preserved. Historical status, amounts, payment labels, photo references and reported facts remain unverified historical data. Importing does not create a technical sign-off, verified payment, payroll entitlement or invoice.

For an authorised transfer, provision an explicitly read-only `VEHICLE_LEGACY_EXPORT_DATABASE_URL` and run `bun scripts/export-legacy-vehicle-bookings.ts /secure/external/path/bookings.jsonl --write`. The destination must be outside the repository and must not already exist. Protect the file as confidential and check export counts and any partial output before use. The script is never run automatically.

In VMMS, provision site-scoped `legacy.vehicle.read`, `legacy.vehicle.import` and `legacy.vehicle.review` grants separately. An importer reviews and imports each JSON Lines record. A different authorised reviewer links it to an independently verified existing service request or records it as unmatched with a reason. Review revisions are append-only. Reconcile counts and references before retiring any source access. Large files must be securely split below the UI's 20 MB limit.

## Release and remaining work

- Apply reviewed additive migrations to each environment only through its approved release process. Configure the signed booking integration and verify its outbox, tracking and pricing before enabling public submissions.
- No historical export is required for the fresh setup. Use the optional archive process only if real records are later identified and authorised.
- Inventory estate and mixed-scope HR or billing records with their owners before any future migration. The vehicle export deliberately excludes unrelated employee, estate and finance data.
- Review scheduled jobs and legacy integration consumers before release. Archive routing can interrupt existing consumers.

No source records are deleted.
