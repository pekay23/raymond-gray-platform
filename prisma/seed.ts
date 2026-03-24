import { prisma } from '../src/lib/prisma';
import { hash } from 'bcryptjs';
import { Role, Prisma } from '../src/generated/prisma';

async function main() {
  if (process.env.NODE_ENV === 'production') {
    console.error('ERROR: Seed script must not run in production.');
    process.exit(1);
  }

  const password = await hash('123', 12);

  const testUsers: Prisma.UserCreateInput[] = [
    {
      email: 'admin@raymondgray.com',
      name: 'Admin User',
      role: Role.ADMIN,
      password: password,
      emailVerified: new Date(),
    },
    {
      email: 'admin1@raymondgray.com',
      name: 'Admin',
      role: Role.ADMIN,
      password: password,
      emailVerified: new Date(),
    },
    {
      email: 'tech@raymondgray.com',
      name: 'Tech Test',
      role: Role.TECHNICIAN,
      password: password,
      emailVerified: new Date(),
    },
    {
      email: 'tech1@raymondgray.com',
      name: 'Tech Test 2',
      role: Role.TECHNICIAN,
      password: password,
      emailVerified: new Date(),
    },
    {
      email: 'client@raymondgray.com',
      name: 'Client Test',
      role: Role.CLIENT,
      password: password,
      emailVerified: new Date(),
    },
  ];

  console.log('Seeding test users...');

  for (const user of testUsers) {
    if (!user.email) continue;
    const existing = await prisma.user.findUnique({
      where: { email: user.email },
    });

    if (!existing) {
      await prisma.user.create({
        data: user,
      });
      console.log(`Created user: ${user.email}`);
    } else {
      // Update password to "123" for existing test users to ensure login works
      await prisma.user.update({
        where: { email: user.email },
        data: { password: user.password },
      });
      console.log(`Updated user: ${user.email}`);
    }
  }

  console.log('Seeding successful.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
