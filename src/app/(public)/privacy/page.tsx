import type { Metadata } from "next";
import Image from "next/image";

export const metadata: Metadata = {
  title: "Privacy Policy | Raymond Gray",
  description:
    "How Raymond Gray Limited collects, uses, and protects personal information across its websites and client portal.",
};

const UPDATED = "23 May 2026";

export default function PrivacyPage() {
  return (
    <main id="main-content" className="rg-public relative">
      <div className="pointer-events-none fixed inset-0 z-0 flex items-center justify-center opacity-[0.03]">
        <Image
          src="/images/logos/RaymondgraylogoBW.png"
          alt="Raymond Gray Watermark"
          width={800}
          height={800}
          className="max-w-[80vw] object-contain"
        />
      </div>
      <section className="relative z-10 mx-auto max-w-3xl px-6 py-20 md:py-28">
        <p className="font-mono text-[11px] uppercase tracking-widest text-rg-ink-mute">Legal</p>
        <h1 className="mt-3 text-4xl font-semibold tracking-tight text-rg-ink">Privacy Policy</h1>
        <p className="mt-3 text-sm text-rg-ink-mute">Last updated: {UPDATED}</p>

        <div className="rg-legal mt-10 space-y-8 text-rg-ink-soft">
          <p>
            Raymond Gray Limited (&ldquo;Raymond Gray&rdquo;, &ldquo;we&rdquo;, &ldquo;us&rdquo;) provides integrated
            facility management services and operates this website and the secure client, technician, and
            administrator portal (together, the &ldquo;Service&rdquo;). This policy explains what personal
            information we collect, how we use it, and the choices you have. We are based in Accra, Ghana.
          </p>

          <div>
            <h2 className="text-xl font-semibold text-rg-ink">1. Information we collect</h2>
            <ul className="mt-3 list-disc space-y-2 pl-6">
              <li>
                <strong>Account information</strong> — when you register or sign in (including via Google), we
                receive your name, email address, and, for Google sign-in, your profile image and basic
                profile details. Technicians and staff accounts may include role and specialty.
              </li>
              <li>
                <strong>Service information</strong> — details you submit through enquiries, discovery and
                pre-mobilisation forms, service and vehicle bookings, and content related to facilities,
                equipment, tasks, and reports.
              </li>
              <li>
                <strong>Location data</strong> — where you provide it (for example, a job site or, for
                technicians, live location while a job is in progress) to coordinate and dispatch service.
              </li>
              <li>
                <strong>Technical and usage data</strong> — IP address, device and browser information, and
                interactions with the Service, collected to operate, secure, and improve it.
              </li>
            </ul>
          </div>

          <div>
            <h2 className="text-xl font-semibold text-rg-ink">2. How we use information</h2>
            <ul className="mt-3 list-disc space-y-2 pl-6">
              <li>To create and manage accounts and authenticate sign-in.</li>
              <li>To deliver, schedule, dispatch, and report on facility management services you request.</li>
              <li>To communicate with you about enquiries, bookings, and account or service notices.</li>
              <li>To secure the Service, prevent abuse, and meet legal and contractual obligations.</li>
            </ul>
          </div>

          <div>
            <h2 className="text-xl font-semibold text-rg-ink">3. Service providers</h2>
            <p className="mt-3">
              We share information only as needed with processors who help us run the Service, under
              appropriate safeguards: <strong>Supabase</strong> (authentication, database, storage,
              real-time), <strong>Google</strong> (sign-in, where you choose it), <strong>Resend</strong>
              (transactional email), <strong>Vercel</strong> (hosting/analytics), and <strong>Neon</strong>
              (database backup). We do not sell your personal information.
            </p>
          </div>

          <div>
            <h2 className="text-xl font-semibold text-rg-ink">4. Data retention</h2>
            <p className="mt-3">
              We keep personal information for as long as your account is active or as needed to provide the
              Service, then for the period required to meet legal, accounting, or reporting obligations,
              after which it is deleted or anonymised.
            </p>
          </div>

          <div>
            <h2 className="text-xl font-semibold text-rg-ink">5. Security</h2>
            <p className="mt-3">
              Access is protected by authenticated accounts, role-based access controls, database row-level
              security, and encryption in transit. No method of transmission or storage is completely secure,
              but we work to protect your information using industry-standard measures.
            </p>
          </div>

          <div>
            <h2 className="text-xl font-semibold text-rg-ink">6. Your rights</h2>
            <p className="mt-3">
              Subject to applicable law, you may request access to, correction of, or deletion of your
              personal information, and you may withdraw consent or object to certain processing. To make a
              request, contact us at the address below.
            </p>
          </div>

          <div>
            <h2 className="text-xl font-semibold text-rg-ink">7. Cookies</h2>
            <p className="mt-3">
              We use strictly necessary cookies to keep you signed in and to operate the Service, and limited
              analytics to understand usage. You can control cookies through your browser settings.
            </p>
          </div>

          <div>
            <h2 className="text-xl font-semibold text-rg-ink">8. Children</h2>
            <p className="mt-3">The Service is intended for businesses and adults; it is not directed to children under 18.</p>
          </div>

          <div>
            <h2 className="text-xl font-semibold text-rg-ink">9. Changes</h2>
            <p className="mt-3">
              We may update this policy from time to time. Material changes will be posted here with a revised
              &ldquo;last updated&rdquo; date.
            </p>
          </div>

          <div>
            <h2 className="text-xl font-semibold text-rg-ink">10. Contact</h2>
            <p className="mt-3">
              Questions or requests: <a className="text-rg-accent underline" href="mailto:info@raymond-gray.org">info@raymond-gray.org</a>,
              Raymond Gray Limited, Accra, Ghana.
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}
