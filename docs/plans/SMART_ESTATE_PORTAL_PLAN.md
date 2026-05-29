# Smart Estate — Portal Build Plan (from demo → production)

**Source demo:** `rg-smart-estate-demo-fixed.html` (browser-only MVP for *Heritage 100*, Accra).
**Business:** Raymond Gray — Integrated Facilities Management (IFM) in Ghana.
**Roles:** `CLIENT` · `TECHNICIAN` · `STAFF` · `ADMIN` · `SUPER_ADMIN` (invisible; full control).
**Method:** Inventory the demo → map to what already exists in the codebase → gap analysis → per-role "ideal portal" → concrete create/update list → cross-cutting work → phased execution.

> Status legend: ✅ exists & adequate · 🟡 exists but thin/mock · 🔨 create new · 🔁 update with more content.

---

## 1. What the demo actually demonstrates

The demo is a **single-property estate-management console** (one supervisor view, "S. Mensah · Heritage 100"). Its pages and the data behind them:

| Demo page | Purpose | Data shown |
|---|---|---|
| **Dashboard** | Estate at-a-glance | KPI cards (Open Complaints, Work Orders, PM Due, Completion %), **AI Intelligence Layer** (critical/trend/PM-overdue alerts), Recent Complaints, Staff On Site, PM snapshot |
| **Complaints Register** | AI-classified complaint list | ID, complaint, location, type, **priority**, **AI score bar**, status; Log + Export |
| **Work Orders** | Maintenance/repair tasks | KPIs (Critical/In-Progress/Open/Completed), table (WO#, title, asset, assignee, due, priority, status) |
| **PM Schedule** | Planned servicing | ID, asset, type, due, assignee, status (Overdue/Due Soon/Scheduled/Done) |
| **Asset Register** | Managed assets | Asset ID, name, type, location, **condition**, last PM |
| **Staff & Roles** | On-site personnel | Cards: name, role, **on-site/off-site**, active task count |
| **AI Report** | Monthly estate intelligence | AI exec summary, complaints-by-category bars, KPI snapshot, AI recommendations timeline |
| **Log Complaint** | Intake + AI classify | Reporter, location, description, photo → AI classify (type/priority/score/dept/SLA/action) → **Confirm & Raise WO** |

**Signature ideas worth preserving:**
- **AI everywhere** — classification at intake, proactive dashboard alerts, monthly narrative report. (Now backed by the real provider layer in `src/lib/ai.ts`.)
- **Complaint → AI triage → Work Order** as one continuous flow.
- **Priority + AI score** as first-class visual signals.
- **Asset condition** + **last PM** as health signals feeding PM scheduling.
- **On-site presence** for staff/technicians.
- **Estate / property** as the organising unit (maps to our `Facility` under a `Company`).

---

## 2. Current platform mapping (already built)

The platform is **well past the demo** in breadth. Relevant models already exist:
`Company, Facility, Equipment, Task, Complaint, PreventiveMaintenance, Skill, Shift, VehicleBooking, Inquiry, DiscoveryReport, Invoice, Message, Notification, InventoryItem, DigitalIdCard, SystemSettings`.

Demo concept → platform reality:

| Demo | Platform today | State |
|---|---|---|
| Estate Dashboard | `admin/estate-dashboard` + `/api/admin/estate-dashboard` | 🟡 verify it's real data + has the AI alert layer |
| Complaints Register | `admin/complaints` (+ `[id]`, `stats`, `raise-wo`) | ✅ real, paginated, raise-WO exists |
| Work Orders | `Task` model + `technician/jobs` + `admin/tasks` | 🟡 admin Work Order board needs the demo's KPI+table polish |
| PM Schedule | `admin/pm-schedule`, `client/pm-schedule` (+ stats) | ✅ just upgraded (cascading selectors, technician dropdown) |
| Asset Register | `admin/equipment` (+ `companies/[id]`) | ✅ real; condition/last-PM fields exist on `Equipment` |
| Staff & Roles | `admin/users`, `staff/directory`, `staff/hr/users` | 🟡 no **on-site presence** / per-person task load |
| AI Report | `admin/ai-report` + `/api/admin/ai/report` | ✅ just rebuilt on real data + real AI |
| Log Complaint | `client/log-complaint`, `admin/log-complaint`, `/api/admin/ai/classify` | ✅ real AI classify |
| AI provider mgmt | `Settings → Infrastructure` + `/api/admin/settings/ai` | ✅ just built (DB-managed, encrypted, model switch) |

**Conclusion:** This is mostly a **consolidation + enrichment** effort, not a greenfield build. The biggest *new* concepts are **presence/on-site status**, a **unified Work Order board for admins**, and **role-appropriate surfacing** of the estate data clients/technicians should see.

---

## 3. Gap analysis (what's missing or thin)

### A. Estate operations cohesion
- The estate features (estate-dashboard, complaints, pm-schedule, ai-report) live in their own nav group but the **dashboard AI alert layer** from the demo (critical/trend/overdue insights) should be confirmed/added on `estate-dashboard`.
- **Admin Work Order board** matching the demo (KPI row + filterable table spanning `Task` + complaint-raised WOs) — `admin/tasks` exists; confirm it has the demo's clarity.
- **Asset condition health** view (group equipment by condition; surface "Poor/overdue PM" as a worklist that feeds PM creation).

### B. Presence / on-site (new)
- No "On Site / Off Site" or **active task count** per technician/staff. The demo leans on this for dispatch confidence. Supabase Realtime presence is scaffolded (`usePresence`) — wire it.

### C. Client-facing estate visibility
- Client has `complaints`, `pm-schedule`, `facilities`, `requests`, `reports`, `billing`. Verify each shows **real, company-scoped** data (RLS + query scoping), not placeholders. The client's mental model from the demo: "what's happening at *my* property" — complaints status, upcoming PM, asset health, who's on site, verify staff by ID.

### D. Technician field experience
- `technician/jobs` (Work Orders), `vehicle-jobs`, `hse`, `discovery` exist. Gaps vs. an ideal field app: **today's assignments with priority/SLA**, **accept/start/complete with photo evidence + notes**, **PM tasks assigned to me**, and **my on-site check-in** (presence).

### E. Staff/admin back-office
- Staff portal is thin (dashboard, messages, directory, id-card). Staff in an FM company do **complaint triage, dispatch, PM planning, asset register upkeep, reporting**. Decide which estate-ops pages STAFF should access (currently mostly ADMIN-gated).

### F. Super admin (invisible)
- Requirement: **invisible to the whole system, full control**. Partially handled (impersonation backdoor; `HIDDEN_ROLES`; verify-staff now excludes SUPER_ADMIN). Needs a **consistent audit**: every list, directory, dispatch picker, presence view, and verification must exclude SUPER_ADMIN, while SUPER_ADMIN retains read/write everywhere.

### G. Ghana / FM domain specifics
- Currency **GHS**, MoMo payment instructions (already in Finance settings), local SLAs, generator/water-pump/lift-heavy asset mix, rainy-season risk framing (the demo's AI copy reflects this — keep it).

---

## 4. Per-role "ideal portal"

### CLIENT (estate owner / facilities manager at the client org)
"What's happening at my property, and is it being handled?"
1. **Dashboard** 🔁 — KPIs (open complaints, upcoming PM, assets needing attention), recent activity, who's on site now, quick "Log Complaint".
2. **Complaints** ✅ — log + track status/priority/AI action; see resolution.
3. **PM Schedule** ✅ — upcoming/מcompleted servicing for their facilities.
4. **Facilities & Assets** 🔁 — real `Facility`/`Equipment` with condition + last PM (replace any inquiry-string placeholder).
5. **Verify Staff** 🔨 — scan/enter **Staff ID (RGUS-xxxxx)** to confirm a technician on site (now displayId-based).
6. **Reports** 🟡 — periodic service report (could reuse AI report scoped to their facilities).
7. **Billing** 🟡 — invoices + MoMo/bank pay instructions.
8. **Messages** ✅.

### TECHNICIAN (field)
"What do I do today, and how do I evidence it?"
1. **Dashboard** 🔁 — today's jobs by priority/SLA, PM tasks assigned to me, on-site check-in.
2. **Work Orders** ✅ — accept → start → complete; checklist; **before/after photos** (Supabase storage); notes.
3. **PM Tasks (mine)** 🔨 — PM filtered to assignee = me (the demo assigns PM to technicians).
4. **Vehicle Jobs** ✅ · **HSE/Safety form** ✅ · **Discovery** ✅.
5. **Digital ID** ✅ — present for client verification.
6. **Presence** 🔨 — on-site toggle / auto-presence.

### STAFF (back office / supervisors)
"I triage, dispatch, plan, and report."
1. **Dashboard** 🔁 — estate ops snapshot for their department.
2. **Complaint triage** 🔁 — review AI classification, adjust, **raise Work Order**, assign technician.
3. **Dispatch** 🔨 — technicians by skill/availability/presence → assign (Skill + Shift models exist).
4. **PM planning** ✅ — create/assign PM.
5. **Asset register upkeep** ✅ — condition updates.
6. **Directory** ✅ · **Messages** ✅ · **Digital ID** ✅.
   **Access is department-scoped** (decision #1): e.g. Finance staff → billing/finance only; Maintenance/Operations staff → complaints, work orders, PM, dispatch, assets. Driven by a department→allowed-sections map.

### ADMIN (estate/operations management)
Everything STAFF has **plus** Companies, Users, AI Report, Settings (incl. AI providers), ID generator, Shifts, Skills, Reports, Broadcasts, Site Audits, technician-monitor.

### SUPER_ADMIN (invisible)
- Full access via ADMIN surfaces + impersonation.
- **Invisible everywhere:** excluded from users lists (for non-super viewers), staff directory, dispatch pickers, presence, verify-staff (done), reports/counts, ID generator target list. Audit checklist in §6.G.

---

## 5. Pages to CREATE

| # | Page / API | Role | Content |
|---|---|---|---|
| C1 | `client/verify-staff` (page) | CLIENT | Wrap existing `QrScanner`; scan/enter **RGUS-xxxxx**, show verified name + Staff ID + role/position. (API already fixed.) |
| C2 | `technician/pm` + scope `/api/admin/pm-schedule?assignedTo=me` | TECH | PM tasks assigned to the signed-in technician; mark done with note. |
| C3 | `staff/dispatch` + `/api/staff/dispatch` | STAFF/ADMIN | Technicians filtered by **skill, shift/availability, presence, proximity**; assign to a Work Order/complaint. Department-gated. |
| C4 | **`admin/work-orders`** (dedicated — decision #2) | STAFF/ADMIN | Demo-style WO board: KPI row + filterable table (WO#, title, asset, assignee, due, priority, status). |
| C5 | **Check-in + geofence** presence (decision #4) | TECH/STAFF | "Check in" button validates geolocation vs `Facility` lat/long radius → On-Site; check-in/out record; show On-Site/Off-Site + task count on directory/dispatch/dashboard. |
| C6 | `client/assets` (or merge into `client/facilities`) | CLIENT | Company-scoped asset register with condition + last PM. |
| C7 | **`client/reports` AI variant** + `/api/client/report` (decision #3) | CLIENT | Client-specific AI report scoped to their facilities; lighter resident framing; rule-based fallback. |
| C8 | **Property selector** component + `propertyId` scoping (decision #5) | ADMIN/STAFF | Per-property or "All properties" aggregate across all estate-ops dashboards/lists. |

> Keep each new list page on the **table + mobile-card** pattern and the **server-pagination hook** already standardised.

## 6. Pages to UPDATE (more content / real data)

| # | Page | Change |
|---|---|---|
| U1 | `admin/estate-dashboard` | Ensure **AI Intelligence Layer** (critical alert, trend alert, PM-overdue) is present and data-driven; KPI parity with demo. |
| U2 | `client/dashboard` | Real company-scoped KPIs + "who's on site" + recent complaint activity + quick log. |
| U3 | `technician/dashboard` | Today's jobs by priority/SLA, **my PM tasks**, on-site check-in, completion stats. |
| U4 | `client/facilities` | Replace any inquiry-derived placeholder with real `Facility`/`Equipment` + condition/last-PM. |
| U5 | `staff/directory` & `admin/users` | Add **on-site presence** + active task count; confirm SUPER_ADMIN hidden. |
| U6 | `admin/complaints` detail | Confirm AI action, raise-WO, assign technician, photo evidence, supervisor notes all wired. |
| U7 | `client/reports` | Implement as the **dedicated client AI report** (C7), scoped to the client's facilities — not the admin report. |
| U8 | `admin/equipment` | "Needs attention" view: condition = Poor or PM overdue → one-click create PM. |

### G. SUPER_ADMIN invisibility audit (cross-cutting)
Check/scrub every place that lists or counts users/staff:
`admin/users` (✅ HIDDEN_ROLES), `staff/directory`, dispatch picker (C3), presence (C5), `verify-staff` (✅ done), ID generator user list, AI report department/staff aggregations, any "staff on site" widget. Rule: **non-super viewers never see SUPER_ADMIN; SUPER_ADMIN sees all.**

---

## 7. Cross-cutting matters

1. **AI** — provider layer done (Gemini→OpenRouter→OpenAI, DB-managed, encrypted, model switch). Next: reuse it for (a) dashboard proactive alerts, (b) client-scoped reports. Always keep the rule-based fallback.
2. **Realtime** — `useRealtimeChannel`/`usePresence` exist; wire presence + live complaint/WO updates (the demo implies live ops).
3. **Storage** — before/after photos on Work Orders & complaints via the existing buckets (`job-photos`, etc.).
4. **RLS** — every new client/technician query must be company/assignment-scoped; RLS is deny-by-default, so add policies for any new access path.
5. **Pagination + mobile** — keep the standardised `usePaginatedList` + table/mobile-card + `ListLoadingBar`.
6. **Ghana/FM specifics** — GHS currency, MoMo (done in Finance), lift/generator/pump/water/CCTV asset taxonomy, rainy-season risk framing in AI prompts.
7. **IDs** — `displayId` (RGUS-xxxxx) is the human/verifiable identifier; never surface the cuid (verify-staff fixed; audit other surfaces).

---

## 8. Phased execution

- **Phase A — Estate ops parity + multi-property (admin/staff):** C8 property selector · U1 estate-dashboard AI layer · C4 dedicated Work Order board · U6 complaint→WO→assign · U8 equipment "needs attention" · department-access map (decision #1). *Exit:* any single property — or all — can be run end-to-end from admin/staff with department-appropriate access.
- **Phase B — Field & client loop:** U3 technician dashboard + C2 my-PM + photo evidence · C1 client verify-staff · U2/U4 client dashboard + real facilities/assets. *Exit:* technician executes, client sees + verifies.
- **Phase C — Dispatch & presence:** C5 check-in + geofence presence · C3 dispatch board · U5 directory presence. *Exit:* assign the right tech by skill/availability/presence, with verified on-site check-in.
- **Phase D — Intelligence & reporting:** C7 client-specific AI report · dashboard proactive AI alerts · periodic report export. *Exit:* AI insight reaches both admin and client.
- **Phase E — Hardening:** §6.G SUPER_ADMIN invisibility audit · RLS policies for new paths · department-access enforcement in API guards · both-theme/4-breakpoint QA · gates green.

Each phase ends with `bunx tsc --noEmit` · `bun run lint` · `bun run test` · `bun run build` green.

---

## 9. Decisions — ANSWERED

1. **STAFF scope → department-scoped "all".** STAFF can access the full estate-ops toolset **filtered by their department** (`User.staffDepartment`). A Finance staffer sees finance/billing, not dispatch or PM planning; a Maintenance/Operations staffer sees complaints, work orders, PM, dispatch, assets. Implement a **department → allowed-sections map** (extend `getPortalConfig`'s staff branch in `portal-config.ts`) and enforce it both in nav and in route/API guards. Default (no/unknown department) = operations toolset minus admin-only settings.
2. **Work Orders → dedicated page.** Build a new **`admin/work-orders`** (also exposed to eligible STAFF) as the demo-style board (KPI row + filterable table over `Task` + complaint-raised WOs). Leave `admin/tasks` as-is or redirect it.
3. **Client reports → client-specific.** Build a **dedicated client report** (its own endpoint/variant), not the admin AI report. Scope strictly to the client's company/facilities; lighter, resident-friendly framing; reuse the `src/lib/ai.ts` layer + rule-based fallback.
4. **Presence → on-site check-in + geofence.** Technician taps **Check in** on arrival; the browser geolocation is validated against the `Facility` lat/long (within a radius) before presence flips to **On-Site**. Store a check-in/out record; show On-Site/Off-Site + last check-in on directory/dispatch/dashboards. Manual override for poor-GPS sites.
5. **Multi-property → yes.** Production is multi-company/multi-facility (schema already supports it). Admin/STAFF dashboards get a **property selector** with an **"All properties"** aggregate view; KPIs, complaints, WOs, PM, presence all filter by the selected property (or aggregate). Persist the last selection per user.

### Implementation notes from the answers
- **Department access map** (#1) — central constant + guard helper; every estate-ops page/API checks it. Keep SUPER_ADMIN bypass.
- **Geofencing** (#4) — needs `Facility.latitude/longitude` populated; add a `CheckIn`/presence record (or reuse `Shift`/a new `Attendance` model). Validate radius server-side; never trust client-reported "on site".
- **Property selector** (#5) — a shared client component + a `propertyId` query/cookie that every estate-ops query honours; "all" = no filter (scoped to companies the user manages).
