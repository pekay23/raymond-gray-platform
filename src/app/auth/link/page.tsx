import Link from "next/link";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { nextAuthAuth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { hasSharedAuthConfig, SHARED_AUTH_PROVIDER_ID } from "@/lib/shared-auth-link";
import { linkSharedAuthAccount } from "@/app/signin/actions";

export default async function LinkSharedAuthPage() {
  const session = await nextAuthAuth();
  if (!session?.user?.id || session.user.status !== "APPROVED") {
    redirect("/signin?callbackUrl=%2Fauth%2Flink");
  }

  const cookieStore = await cookies();
  const impersonating = Boolean(cookieStore.get("impersonate_id"));
  const existingLink = await prisma.account.findFirst({
    where: { provider: SHARED_AUTH_PROVIDER_ID, userId: session.user.id },
    select: { id: true },
  });

  return (
    <main className="min-h-screen bg-rg-bg px-6 py-16 text-rg-ink">
      <section className="mx-auto max-w-xl space-y-6 rounded-2xl border border-rg-line bg-rg-bg-2 p-8 shadow-sm">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-rg-ink-mute">Raymond Gray account security</p>
        <h1 className="text-3xl font-bold">Connect shared sign-in</h1>
        <p className="leading-relaxed text-rg-ink-soft">
          Connect this signed-in portal account to your central Raymond Gray Auth account. You will sign in to both
          accounts during this step. Matching email addresses alone never link accounts. Your portal role and approval
          status stay in the platform account.
        </p>

        {existingLink ? (
          <div className="rounded-lg border border-rg-line p-4" role="status">
            This portal account is already connected to Raymond Gray Auth.
          </div>
        ) : !hasSharedAuthConfig() ? (
          <div className="rounded-lg border border-rg-line p-4" role="status">
            Shared sign-in is not configured in this environment. Your current portal sign-in remains available.
          </div>
        ) : impersonating ? (
          <div className="rounded-lg border border-rg-line p-4" role="alert">
            Account linking is unavailable while impersonation is active. Stop impersonating, then try again.
          </div>
        ) : (
          <form action={linkSharedAuthAccount}>
            <button type="submit" className="rg-btn rg-btn-filled min-h-12 w-full justify-center">
              Verify and connect Raymond Gray Auth
            </button>
          </form>
        )}

        <p className="text-sm text-rg-ink-mute">
          Your existing password, profile, portal data, and permissions are not changed by linking.
        </p>
        <Link href="/" className="inline-flex text-sm font-medium text-rg-ink hover:text-rg-accent">
          Return to the Raymond Gray site
        </Link>
      </section>
    </main>
  );
}
