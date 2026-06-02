import { prisma } from "@/lib/prisma";

async function main() {
  try {
    const count = await prisma.user.count();
    console.log("Count:", count);
  } catch (e) {
    console.error("Error:", e);
  }
}
main();
