import Link from "next/link";

export default function SharedAuthLinkCompletePage() {
  return (
    <main className="min-h-screen bg-rg-bg px-6 py-16 text-rg-ink">
      <section className="mx-auto max-w-xl space-y-5 rounded-2xl border border-rg-line bg-rg-bg-2 p-8 shadow-sm">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-rg-ink-mute">Raymond Gray account security</p>
        <h1 className="text-3xl font-bold">Account connected</h1>
        <p className="leading-relaxed text-rg-ink-soft">
          The shared Auth identity is now explicitly linked to this portal account. Your existing portal role and
          approval status remain unchanged. Next time, use “Continue with Raymond Gray Auth” to sign in.
        </p>
        <Link href="/" className="rg-btn rg-btn-filled inline-flex min-h-12 items-center justify-center px-6">
          Continue to Raymond Gray
        </Link>
      </section>
    </main>
  );
}
