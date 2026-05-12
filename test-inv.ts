import { PrismaClient } from "./src/generated/prisma";
const prisma = new PrismaClient();

async function test() {
  try {
    const items = await prisma.inventoryItem.findMany();
    console.log("TABLE FETCH SUCCESS! COUNT:", items.length);
    if(items.length === 0) {
        console.log("TABLE EMPTY - GENERATING DATA...");
        await prisma.inventoryItem.create({
          data: { sku: "TST-1", name: "Diagnostic Probe", category: "Test", quantity: 1, minQuantity: 0 }
        });
        console.log("WRITE SUCCESS!");
    }
  } catch (e) {
    console.error("FETCH FAILED PHYSICALLY:", e);
  } finally {
    await prisma.$disconnect();
  }
}
test();
