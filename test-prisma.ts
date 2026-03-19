import { prisma } from './src/lib/prisma';
async function test() {
  await prisma.$connect();
  console.log('Prisma connected successfully!');
  await prisma.$disconnect();
}

test();