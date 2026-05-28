import { config } from "dotenv";
config({ path: ".env.local" });

import { prisma } from "./src/lib/prisma";

async function checkPrisma() {
  const user = await prisma.user.findFirst({
    where: { email: "admin1@raymondgray.org" }
  });
  console.log("Prisma User:", user);
}

checkPrisma();
