import { prisma } from '../src/lib/prisma';
import { hash } from 'bcryptjs';
import { Role, Prisma } from '../src/generated/prisma';
import { generateUserDisplayId } from '../src/lib/user-id';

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
      const displayId = await generateUserDisplayId();
      await prisma.user.create({
        data: { ...user, displayId },
      });
      console.log(`Created user: ${user.email} (${displayId})`);
    } else {
      // Update password to "123" and approve existing test users to ensure login works
      await prisma.user.update({
        where: { email: user.email },
        data: { password: user.password, status: 'APPROVED' },
      });
      console.log(`Updated user: ${user.email}`);
    }
  }

  console.log('Seeding news updates...');
  
  const defaultUpdates = [
    { date: "07.05.2026", kind: "Project · Live", title: "Cantonments Tower IFM Mobilisation — Phase 2 Complete.", excerpt: "Successful hand-over of integrated facility management systems for the primary tower, covering HVAC automation and 24/7 security concierge integration." },
    { date: "02.05.2026", kind: "Open Role", title: "Senior BMS Engineer — Accra. Apply by 30 May.", excerpt: "We are seeking an experienced Building Management Systems engineer to lead our technical automation team in Accra. British standards experience required." },
    { date: "28.04.2026", kind: "Build My Home", title: "Cape Coast Residence — Phase 3 Weather-Tight Close-Out.", excerpt: "Milestone achieved for our specialist residential commission. Structural shell and roofing completed to bespoke engineering tolerances." },
    { date: "21.04.2026", kind: "Insight", title: "Asset Health Index — What 12 Months of Trend Data Tells Us.", excerpt: "A deep-dive into how predictive maintenance is reducing emergency repair costs by 40% across our primary commercial portfolio." },
    { date: "14.04.2026", kind: "EV · Fleet", title: "Mixed-Fleet PPM Rollout — First 40 Vehicles Onboarded.", excerpt: "Launch of our comprehensive planned preventative maintenance programme for electric and hybrid corporate fleets." },
    { date: "05.04.2026", kind: "Announcement", title: "Raymond Gray Achieves ISO 41001 Certification.", excerpt: "Formal recognition of our commitment to international facility management standards in the West African market." },
  ];

  // Check count to prevent massive duplication on multiple runs
  const currentCount = await prisma.newsUpdate.count();
  if (currentCount === 0) {
    for (const item of defaultUpdates) {
      await prisma.newsUpdate.create({ data: item });
    }
    console.log(`Seeded ${defaultUpdates.length} initial news updates.`);
  } else {
    console.log("News updates already populated, skipping seed.");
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