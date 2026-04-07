import { prisma } from './src/lib/prisma';
import { generateJobId } from './src/lib/job-id';

async function test() {
  try {
    await prisma.$connect();
    console.log('Connected to DB');
    
    const jobId = await generateJobId();
    console.log('Generated Job ID:', jobId);
    
    const count = await prisma.vehicleBooking.count();
    console.log('Current booking count:', count);

    const testBooking = await prisma.vehicleBooking.create({
      data: {
        jobId: `TEST-${Date.now()}`,
        fullName: "Test User",
        whatsappNumber: "0000000000",
        location: "Test Location",
        vehicleMake: "Test Make",
        vehicleModel: "Test Model",
        regNumber: "TEST-123",
        serviceType: "A1",
        description: "Test Description",
        bookingOption: "dropoff"
      }
    });
    console.log('Created test booking:', testBooking.id);
    
    // cleanup
    await prisma.vehicleBooking.delete({ where: { id: testBooking.id } });
    console.log('Cleaned up test booking');

  } catch (error: any) {
    console.error('Prisma Error:', error);
    if (error.code) console.error('Error Code:', error.code);
    if (error.meta) console.error('Error Meta:', error.meta);
  } finally {
    await prisma.$disconnect();
  }
}

test();
