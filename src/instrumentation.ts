export async function register() {
  if (process.env.RG_RUNTIME === "cloudflare" || typeof (globalThis as {WebSocketPair?: unknown}).WebSocketPair !== "undefined") return; // Operator provisioning is explicit, never isolate startup.
  if (process.env.NEXT_RUNTIME === "nodejs") {
    const superAdminEmail = process.env.SUPER_ADMIN_EMAIL;
    if (superAdminEmail) {
      try {
        const { prisma } = await import("./lib/prisma");
        
        const existing = await prisma.user.findUnique({
          where: { email: superAdminEmail }
        });
        
        if (!existing) {
          const { generateUserDisplayId } = await import("./lib/user-id");
          const displayId = await generateUserDisplayId();
          
          await prisma.user.create({
            data: {
              email: superAdminEmail,
              name: "System Administrator",
              role: "SUPER_ADMIN",
              status: "APPROVED",
              isSystemAccount: true,
              displayId,
              emailVerified: new Date(),
            }
          });
          console.log(`[Boot] Provisioned SUPER_ADMIN account for ${superAdminEmail}`);
        } else if (existing.role !== "SUPER_ADMIN") {
          await prisma.user.update({
            where: { email: superAdminEmail },
            data: { role: "SUPER_ADMIN", isSystemAccount: true }
          });
          console.log(`[Boot] Elevated ${superAdminEmail} to SUPER_ADMIN`);
        }
      } catch (e) {
        console.error("[Boot] Failed to provision SUPER_ADMIN:", e);
      }
    }
  }
}
