import { config } from 'dotenv';
config({ path: '.env.local' });
import { prisma } from './src/lib/prisma';
async function main() {
  const user = await prisma.user.findFirst({where: {email: 'admin1@raymondgray.org'}});
  console.log(user);
}
main().catch(console.error);
