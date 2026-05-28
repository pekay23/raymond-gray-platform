# Supabase Storage — bucket + RLS setup

The app uploads via `uploadToBucket()` (`src/lib/supabase/storage.ts`) using the **browser** Supabase client, so the signed-in user's RLS policies apply. **Uploads fail until the buckets below exist** — they can only be created in the Supabase dashboard / SQL, not from app code.

## Buckets

| Bucket | Used by | Public? |
|---|---|---|
| `id-photos` | Digital ID-card portraits (`IdCardGenerator`) | yes (read) |
| `avatars` | User profile photos (settings) | yes (read) |
| `company-logos` | Company logos (admin) | yes (read) |
| `equipment-docs` | Equipment manuals/docs (admin) | yes (read) |
| `job-photos` | Vehicle/job photos (technician) | yes (read) |

All are **public-read** (the app stores `getPublicUrl()` and renders it directly). Writes are restricted to authenticated users by RLS.

## Create buckets (Dashboard → Storage → New bucket)
Create each of the five names above with **Public bucket = ON**. Or via SQL:

```sql
insert into storage.buckets (id, name, public)
values
  ('id-photos','id-photos', true),
  ('avatars','avatars', true),
  ('company-logos','company-logos', true),
  ('equipment-docs','equipment-docs', true),
  ('job-photos','job-photos', true)
on conflict (id) do nothing;
```

## RLS policies (Storage → Policies, or SQL)
Public read + authenticated write/update/delete on these buckets:

```sql
-- Public read for the five app buckets
create policy "rg public read"
on storage.objects for select
to public
using (bucket_id in ('id-photos','avatars','company-logos','equipment-docs','job-photos'));

-- Authenticated users may upload
create policy "rg auth insert"
on storage.objects for insert
to authenticated
with check (bucket_id in ('id-photos','avatars','company-logos','equipment-docs','job-photos'));

-- Authenticated users may overwrite / delete (upsert is used)
create policy "rg auth update"
on storage.objects for update
to authenticated
using (bucket_id in ('id-photos','avatars','company-logos','equipment-docs','job-photos'));

create policy "rg auth delete"
on storage.objects for delete
to authenticated
using (bucket_id in ('id-photos','avatars','company-logos','equipment-docs','job-photos'));
```

> Tighten later if needed (e.g. avatars writable only under a user's own `auth.uid()` prefix). Current policy is "any authenticated user can write to app buckets", which matches the staff/admin tooling.

## Notes
- Object paths are `<prefix>/<uuid>.<ext>` via `storagePath()` (collision-safe). Prefixes used: ID cards `cards/`, avatars `<userId>/`, logos `<companyId>/`, equipment `<equipmentId>/`, job photos `<bookingId>/`.
- Supabase serves storage objects with `Access-Control-Allow-Origin: *`, so the html-to-image ID-card PNG/PDF export still works with remote photo URLs.
- Legacy ID cards stored a base64 data URL in `DigitalIdCard.photoUrl`; those keep rendering. New uploads store a bucket URL.
