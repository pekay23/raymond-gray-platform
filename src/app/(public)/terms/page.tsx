import type { Metadata } from "next";
import Image from "next/image";

export const metadata: Metadata = {
  title: "Terms of Service | Raymond Gray",
  description:
    "The terms governing use of Raymond Gray Limited's website and client portal.",
};

const UPDATED = "23 May 2026";

export default function TermsPage() {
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
        <h1 className="mt-3 text-4xl font-semibold tracking-tight text-rg-ink">Terms of Service</h1>
        <p className="mt-3 text-sm text-rg-ink-mute">Last updated: {UPDATED}</p>

        <div className="rg-legal mt-10 space-y-8 text-rg-ink-soft">
          <p>
            These Terms govern your access to and use of the Raymond Gray Limited website and secure portal
            (the &ldquo;Service&rdquo;). By creating an account or using the Service, you agree to these Terms.
          </p>

          <div>
            <h2 className="text-xl font-semibold text-rg-ink">1. The Service</h2>
            <p className="mt-3">
              The Service lets clients request and track facility management work; lets technicians receive and
              update assigned jobs; and lets administrators manage operations. Service requests are subject to
              assessment, scoping, and a separate written agreement or quotation; submitting a request does not
              by itself create a binding service contract.
            </p>
          </div>

          <div>
            <h2 className="text-xl font-semibold text-rg-ink">2. Accounts</h2>
            <p className="mt-3">
              You must provide accurate information, keep your credentials secure, and are responsible for
              activity under your account. We may suspend or terminate accounts that breach these Terms or pose
              a security risk. Some accounts require approval before access is granted.
            </p>
          </div>

          <div>
            <h2 className="text-xl font-semibold text-rg-ink">3. Acceptable use</h2>
            <ul className="mt-3 list-disc space-y-2 pl-6">
              <li>Do not misuse, disrupt, or attempt to gain unauthorised access to the Service.</li>
              <li>Do not upload unlawful, infringing, or harmful content.</li>
              <li>Use the Service only for legitimate facility management purposes.</li>
            </ul>
          </div>

          <div>
            <h2 className="text-xl font-semibold text-rg-ink">4. Intellectual property</h2>
            <p className="mt-3">
              The Service, the Raymond Gray name, logo, and content are owned by Raymond Gray Limited and its
              licensors. You may not copy, modify, or redistribute them without permission. Content you submit
              remains yours; you grant us the rights needed to operate the Service and deliver your work.
            </p>
          </div>

          <div>
            <h2 className="text-xl font-semibold text-rg-ink">5. Disclaimers &amp; liability</h2>
            <p className="mt-3">
              The Service is provided &ldquo;as is&rdquo; without warranties of any kind to the fullest extent
              permitted by law. To the maximum extent permitted by law, Raymond Gray Limited is not liable for
              indirect or consequential losses arising from use of the Service. Nothing in these Terms limits
              liability that cannot be limited under applicable law. Specific service warranties (where offered)
              are set out in your separate service agreement.
            </p>
          </div>

          <div>
            <h2 className="text-xl font-semibold text-rg-ink">6. Termination</h2>
            <p className="mt-3">
              You may stop using the Service at any time. We may suspend or end access if these Terms are
              breached or to protect the Service or its users.
            </p>
          </div>

          <div>
            <h2 className="text-xl font-semibold text-rg-ink">7. Governing law</h2>
            <p className="mt-3">
              These Terms are governed by the laws of the Republic of Ghana, and disputes are subject to the
              jurisdiction of its courts.
            </p>
          </div>

          <div>
            <h2 className="text-xl font-semibold text-rg-ink">8. Changes</h2>
            <p className="mt-3">
              We may update these Terms. Continued use after changes take effect constitutes acceptance of the
              revised Terms.
            </p>
          </div>

          <div>
            <h2 className="text-xl font-semibold text-rg-ink">9. Contact</h2>
            <p className="mt-3">
              <a className="text-rg-accent underline" href="mailto:info@raymond-gray.org">info@raymond-gray.org</a>
              {" "}— Raymond Gray Limited, Accra, Ghana.
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}
