import { prisma } from "./src/lib/prisma";

async function main() {
  await prisma.user.updateMany({
    where: { email: 'admin1@raymondgray.org' },
    data: { role: 'SUPER_ADMIN', isSystemAccount: true }
  });
  console.log('Updated role');
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
