import { config } from "dotenv";
config({ path: ".env.local" });
import { prisma } from "./src/lib/prisma";
prisma.user.findUnique({ where: { email: 'tech@raymondgray.com' } }).then(console.log).finally(() => process.exit(0));
