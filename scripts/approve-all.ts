import { config } from "dotenv";
config({ path: ".env" });
import { PrismaClient } from "../src/generated/prisma/client";
const prisma = new PrismaClient();
async function main() {
  await prisma.user.updateMany({ data: { status: 'APPROVED' } });
  console.log('All users approved');
}
main().finally(() => prisma.$disconnect());
