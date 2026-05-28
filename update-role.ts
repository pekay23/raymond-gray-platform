import { prisma } from './src/lib/prisma';

async function main() {
  const emailToUpdate = "admin1@raymondgray.com";
  
  const user = await prisma.user.findUnique({
    where: { email: emailToUpdate }
  });

  if (!user) {
    console.log(`User ${emailToUpdate} not found.`);
    // Try .org just in case
    const orgUser = await prisma.user.findUnique({
      where: { email: "admin1@raymondgray.org" }
    });
    
    if (orgUser) {
      console.log("Found admin1@raymondgray.org, updating that one instead.");
      const updated = await prisma.user.update({
        where: { email: "admin1@raymondgray.org" },
        data: { role: "SUPER_ADMIN" }
      });
      console.log("Success:", updated.email, "is now", updated.role);
    } else {
      console.log("Neither .com nor .org found.");
    }
  } else {
    const updated = await prisma.user.update({
      where: { email: emailToUpdate },
      data: { role: "SUPER_ADMIN" }
    });
    console.log("Success:", updated.email, "is now", updated.role);
  }
}

main()
  .catch(console.error)
  .finally(() => process.exit(0));
