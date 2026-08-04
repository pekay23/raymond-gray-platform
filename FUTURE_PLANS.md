# Raymond Gray Platform: Future Plans & Implementation Roadmap

This document serves as the master checklist and roadmap for upcoming features, refactoring efforts, and enterprise-grade improvements planned for the Raymond Gray facility management platform. The roadmap is divided into strategic phases.

---

## Phase 1: Foundation & Operational Control
*Focus: Stabilizing the UI, establishing granular security, and giving specialized departments their own tailored workspaces.*

### Admin UX Refactoring
- [x] **Dashboard Integration**: Apply the new "Pill" design pattern to other admin modules (e.g., `admin/companies` or `admin/equipment`) to unify the UX across the admin suite.
- [x] **Regression Testing**: Verify that sorting and filtering logic remain performant with large user datasets across all admin pages.
- [x] **Audit Cleanup**: Continue auditing remaining components for legacy `group-data` attributes if any UI inconsistencies appear elsewhere.

### Staff Department Architecture & Permissions
- [ ] **Department-Specific Views**: Create specific portal views and pages for different staff departments (finance staff, cleaning staff, etc.) based on their roles and services offered.
- [ ] **Finance Portal**: Develop the view for finance staff to handle payments, reconciliation, billing, receipts, and financial reports.
- [ ] **Cleaner Portal**: Develop the view for cleaning staff based on the services offered on the public page.
- [x] **Granular Access Control**: Implement granular backend checks and UI restrictions based on the specific `staffDepartment` field of the user, preventing unauthorized privilege escalation.

---

## Phase 2: Digital Identity & On-Site Verification
*Focus: Modernizing how staff prove their identity in the field and how clients verify security.*

### 3D Digital ID Cards (Technician Portal)
- [x] **Digital ID Card View**: Build a dedicated page/modal in the Technician Portal displaying their generated ID card.
- [x] **3D Interactive UI**: Use Framer Motion (or Three.js) to render the card in 3D, allowing it to tilt based on phone gyroscope or touch, complete with a holographic/glossy overlay to feel like a premium physical card.
- [x] **Dynamic QR Verification Code**: Embed a uniquely generated, time-sensitive QR code on the back (or front) of the 3D card.

### Client Verification Scanner (Client Portal)
- [x] **Client Verification Context**: Since clients already see assigned technicians in their portal, build a "Verify Technician on Site" button.
- [x] **QR Scanner Integration**: Integrate a web-based QR scanner for the client to scan the technician's 3D Digital ID card.
- [x] **Validation Handshake**: Upon scanning, query the database to confirm the QR code matches the specific technician assigned to that client's current task/inquiry, displaying a green "Verified Staff" confirmation.

---

## Phase 3: Automation & Field Optimization
*Focus: Empowering technicians in the field and automating tracking.*

### Offline-First Mobile Experience (PWA)
- [ ] **Service Worker Integration**: Convert the portal into a Progressive Web App (PWA) for mobile devices.
- [ ] **Offline Caching**: Allow technicians and cleaners to fill out task completion forms, take photos, and log safety checks in dead zones (e.g., basements).
- [ ] **Background Sync**: Automatically sync cached data to the database the moment the device reconnects to Wi-Fi or cellular networks.

### QR Code / NFC Asset Tagging
- [ ] **Asset QR Generation**: Generate printable QR codes for all entries in the `equipment` and `service-areas` tables.
- [ ] **Instant Equipment History**: Allow technicians to scan a chiller or electrical panel to instantly pull up its maintenance history, manuals, and an option to "Log Service".

### Automated SLA & Penalty Tracking
- [ ] **SLA Countdown Timers**: Add countdown timers to active `tasks` based on priority level.
- [ ] **Auto-Escalation**: If a high-priority incident isn't resolved within the SLA window, automatically escalate to management via SMS/Email and flag potential penalties.

---

## Phase 4: Real-time Communication & Intelligence
*Focus: Advanced routing, IoT predictive capabilities, and financial automation.*

### Smart AI Dispatch & Routing
- [ ] **Auto-Dispatch Engine**: Leverage the `skills`, `shifts`, and `technician-monitor` modules to automatically assign urgent jobs to the closest, available technician with the right skill set.
- [ ] **Dynamic Re-routing**: Adjust schedules dynamically based on traffic or task overruns.

### Unified Communications
- [ ] **In-App Realtime Chat**: Integrate Supabase Realtime chat attached directly to `tasks` for context-specific communication.
- [x] **Push-to-Talk**: Hold-to-talk walkie-talkie for admin/dispatch ↔ field voice. Implemented via Supabase Realtime broadcast of short Opus clips (`src/components/portal/PushToTalk.tsx`) rather than raw WebRTC — avoids paid TURN servers while keeping the same hold-to-talk UX. Floating button in the portal shell for ADMIN/SUPER_ADMIN/STAFF/TECHNICIAN (not clients).

### IoT & Predictive Maintenance
- [ ] **BMS / Sensor Integration**: Connect the `bms` and `energy` modules to real-time IoT sensors via WebHooks/MQTT. Provide manual override capabilities so admin/staff can easily edit or create tasks when sensors are inaccurate or offline.
- [ ] **Preventative Auto & Manual Tasks**: Trigger emergency tasks automatically if sensor data exceeds safe thresholds, while also allowing on-site staff to manually log reports from daily facility workers directly into the same unified task system.

### Financial Automation (Quotes to Invoices)
- [ ] **Digital Quotes**: Generate dynamic links for clients to digitally accept quotes for `inquiries`.
- [ ] **Flexible Invoicing**: Once a `task` is marked complete, automatically generate an invoice that displays our preferred, configurable manual payment methods (e.g., bank transfer details, check instructions) rather than integrating a third-party processor like Stripe.

### Database Architecture
- [ ] **Dual-Writes / Sync**: Implement a logical replication or application-level dual-write architecture to sync the primary Neon database with the secondary Supabase fallback database.
