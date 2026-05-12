import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";

export async function GET(req: Request) {
  const session = await auth();
  if (session?.user?.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    // BYPASS ORM CACHE LOCK: Query Postgres physical tables directly.
    let items: any[] = await prisma.$queryRaw`SELECT * FROM "InventoryItem" ORDER BY name ASC`;

    // SELF-HEALING SEEDER (via Raw SQL to guarantee stability even if memory copy is stale)
    if (items.length === 0) {
      await prisma.$executeRaw`
        INSERT INTO "InventoryItem" (id, sku, name, category, quantity, "minQuantity", unit, location, cost, "createdAt", "updatedAt") 
        VALUES 
        ('cl-seed-01', 'HVAC-FLT-01', 'High-Density MERV 13 Filter', 'BMS', 12, 5, 'pcs', 'Aisle 4 / Bin B', 45.0, NOW(), NOW()),
        ('cl-seed-02', 'ELEC-LED-A60', 'A60 9W LED Bulb Warm', 'Engineering', 84, 20, 'pcs', 'Aisle 2 / Bin F', 3.50, NOW(), NOW()),
        ('cl-seed-03', 'FIRE-EXT-5KG', '5KG CO2 Fire Extinguisher', 'Safety', 4, 8, 'pcs', 'Floor 1 Cache', 120.0, NOW(), NOW()),
        ('cl-seed-04', 'HOSP-SAN-5L', 'Industrial Sanitizer Liquid', 'Hospitality', 15, 5, 'liters', 'Cleaning Closet', 22.0, NOW(), NOW()),
        ('cl-seed-05', 'WKP-CHR-ERG', 'Executive Ergonomic Task Chair', 'Workplace', 6, 2, 'pcs', 'Fulfillment Bay', 240.0, NOW(), NOW())
        ON CONFLICT (sku) DO NOTHING
      `;
      items = await prisma.$queryRaw`SELECT * FROM "InventoryItem" ORDER BY name ASC`;
    }

    // Map database columns correctly if case was altered
    const mapped = items.map((i: any) => ({
      id: i.id,
      sku: i.sku,
      name: i.name,
      category: i.category,
      quantity: i.quantity,
      minQuantity: i.minQuantity,
      unit: i.unit,
      location: i.location,
      cost: i.cost
    }));

    return NextResponse.json({ data: mapped });
    
  } catch (e: any) {
    console.error("[Inventory Direct SQL Err]", e);
    return NextResponse.json({ error: "Internal Fault", details: e.message || "Unknown" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  const session = await auth();
  if (session?.user?.role !== "ADMIN") return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const json = await req.json();
    const id = `cuid-${Date.now()}`;
    const sku = json.sku || `ITEM-${Date.now()}`;
    
    // Direct Inserts ensure we avoid the stale ORM model reference
    await prisma.$executeRaw`
      INSERT INTO "InventoryItem" (id, sku, name, category, quantity, "minQuantity", unit, location, cost, "createdAt", "updatedAt")
      VALUES (
        ${id}, 
        ${sku}, 
        ${json.name}, 
        ${json.category}, 
        ${Number(json.quantity) || 0}, 
        ${Number(json.minQuantity) || 5}, 
        ${json.unit || "pcs"}, 
        ${json.location || null}, 
        ${Number(json.cost) || 0}, 
        NOW(), 
        NOW()
      )
    `;
    
    return NextResponse.json({ success: true, sku });
  } catch (e: any) {
    return NextResponse.json({ error: "Write Fail", details: e.message }, { status: 400 });
  }
}
