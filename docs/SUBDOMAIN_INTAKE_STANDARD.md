# Subdomain Intake Standard

How every Raymond Gray subdomain (vehicle services, remote support, and any
future site) sends submissions into the central platform, and how the platform
**receives and isolates** each one.

The guiding principle: **one subdomain → one dedicated table → one
`/api/<resource>` endpoint → one `/admin/<resource>` section.** No shared
"universal" dumping ground for new subdomains. Each subdomain's data is isolated
end-to-end so it can have its own fields, workflow, statuses, and admin views
without colliding with any other.

> The legacy `UniversalRequest` model + `/api/webhooks/forms` remain only for
> the platform's own marketing contact form and pre-existing generic intake.
> **New subdomains must NOT use it** — they get a dedicated table per this doc.

---

## Reference implementations

| Subdomain | Proxy (subdomain app) | Platform endpoint | Table | Admin | Ref |
|---|---|---|---|---|---|
| `vehicleservices.raymond-gray.org` | `/api/booking` | `/api/vehicle-bookings` | `VehicleBooking` | `/admin/vehicle-bookings` | `RGV-#####` |
| `remotesupport.raymond-gray.org` | `/api/contact` | `/api/support-services` | `SupportServiceRequest` | `/admin/support-requests` | `RGS-#####` |

---

## The data flow (identical for every subdomain)

```
browser ──same-origin──▶ subdomain proxy ──server-to-server──▶ platform /api/<resource>
  (no CORS)              (forwards real IP)     (CORS-locked to that subdomain)
```

Why a server-to-server proxy and not a direct browser call? The platform endpoint
locks CORS to the production subdomain origin, so a browser on `localhost` would
be blocked. The proxy is server-side and therefore exempt — so submissions work
**identically from localhost and from the live site**. The proxy forwards the
visitor's `x-forwarded-for` so the platform rate-limits the real customer, not the
serverless egress IP.

**Auth model:** CORS origin lock + per-IP rate limiting (NOT a shared API key).
This matches `/api/vehicle-bookings`. The platform is the single source of truth
for validation, honeypot, and timing checks; the proxy is a thin shaping/relay.

---

## Adding a new subdomain — checklist

### On the platform (`raymond-gray-platform`)

1. **Prisma model** in `prisma/schema.prisma` — a dedicated table with the
   common intake base fields and your domain-specific columns:
   ```prisma
   enum <Resource>Status { NEW IN_PROGRESS RESOLVED CLOSED }

   model <Resource> {
     id           String   @id @default(cuid())
     ref          String   @unique          // "RGX-00001"
     sourceDomain String
     createdAt    DateTime @default(now())
     updatedAt    DateTime @updatedAt
     // customer fields: fullName, email, phone, company...
     // domain fields...
     status       <Resource>Status @default(NEW)
     notes        String?
     @@index([status]); @@index([createdAt]); @@index([ref])
   }
   ```
2. **Validation** — `src/lib/validations/<resource>.ts` (zod create + update
   schemas, including `honeypot` + `formLoadedAt`).
3. **Ref generator** — `src/lib/<resource>-ref.ts` (mirror `src/lib/support-ref.ts`,
   pick a unique `RGX-` prefix).
4. **Email** — add `send<Resource>Notification` in `src/lib/email.ts`.
5. **API**:
   - `src/app/api/<resource>/route.ts` — `OPTIONS` + CORS, public `POST`
     (rate limit → validate → honeypot → timing → create → notify), admin `GET`
     (paginated list).
   - `src/app/api/<resource>/[id]/route.ts` — admin `GET` / `PATCH` / `DELETE`.
6. **Admin UI**:
   - `src/app/(portal)/admin/<resource>/page.tsx` — list (search + status filter
     + pagination).
   - `src/app/(portal)/admin/<resource>/[id]/page.tsx` — detail + controls.
7. **Nav** — add a link under the **"Subdomain Intake"** section in
   `src/components/portal/portal-config.ts`.
8. **Migration** — `bun prisma migrate dev --name add_<resource>` then
   `bun prisma generate`.

### On the subdomain app

9. **Thin proxy** — `src/app/api/<form>/route.ts` that maps the form fields to
   the platform schema and forwards to `${NEXT_PUBLIC_PARENT_API_URL}/api/<resource>`,
   passing `x-forwarded-for`. (Mirror `vehicle-services/src/app/api/booking`.)
10. **Env** — `NEXT_PUBLIC_PARENT_API_URL` (local: `http://localhost:3000`;
    prod: `https://www.raymond-gray.org`). Run the subdomain on a non-3000 port
    so it never collides with the platform locally.

### On the platform endpoint's CORS

11. Set `Access-Control-Allow-Origin` to the new subdomain's production origin.
