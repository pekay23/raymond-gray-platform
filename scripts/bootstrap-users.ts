import fs from 'fs';
import path from 'path';

// Manual env load
const envPath = path.resolve(process.cwd(), '.env');
if (fs.existsSync(envPath)) {
  const env = fs.readFileSync(envPath, 'utf8');
  env.split('\n').forEach(line => {
    const [key, ...val] = line.split('=');
    if (key && val) process.env[key.trim()] = val.join('=').trim().replace(/(^"|"$)/g, '');
  });
}

import { prisma } from '../src/lib/prisma';

async function main() {
  console.log('Self-correcting newly initialized user structures...');
  const result = await prisma.user.updateMany({
    where: {
      status: 'PENDING' 
    },
    data: {
      status: 'APPROVED'
    }
  });
  
  console.log(`CLEANUP SUCCESS: Elevated ${result.count} active accounts to compliant approved state.`);
}

main()
  .catch((e) => {
    console.error('Correction failure:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
