import { prisma } from './src/lib/prisma';

async function main() {
  const users = await prisma.user.findMany({
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
      emailVerified: true,
      password: true, // Just to check if it exists, not going to print the hash
    }
  });
  
  console.log(users.map(u => ({ ...u, password: !!u.password })));
}

main()
  .catch(e => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
