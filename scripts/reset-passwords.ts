import { PrismaClient } from "../src/generated/prisma";
import { hash } from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const hashed = await hash("123", 12);

  const result = await prisma.user.updateMany({
    where: {
      email: {
        in: [
          "admin@raymondgray.com",
          "admin1@raymondgray.com",
          "tech@raymondgray.com",
          "tech1@raymondgray.com",
          "client@raymondgray.com",
        ],
      },
    },
    data: { password: hashed },
  });

  console.log(`Updated ${result.count} accounts — password set to "123"`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
