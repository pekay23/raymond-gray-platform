import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { z } from "zod";

const inventoryCreateSchema = z.object({
  name: z.string().min(1).max(200),
  category: z.string().min(1).max(100),
  quantity: z.number().int().min(0),
  minQuantity: z.number().int().min(0).optional().default(5),
  unit: z.string().min(1).max(50).optional().default("pcs"),
  location: z.string().max(200).optional(),
  cost: z.number().min(0).optional().default(0),
  sku: z.string().max(100).optional(),
});

const inventoryUpdateSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1).max(200).optional(),
  category: z.string().min(1).max(100).optional(),
  quantity: z.number().int().min(0).optional(),
  minQuantity: z.number().int().min(0).optional(),
  unit: z.string().min(1).max(50).optional(),
  location: z.string().max(200).optional().nullable(),
  cost: z.number().min(0).optional().nullable(),
  sku: z.string().max(100).optional(),
});

export async function GET() {
  const session = await auth();
  if (session?.user?.role !== "ADMIN" && session?.user?.role !== "SUPER_ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    let items = await prisma.inventoryItem.findMany({ orderBy: { name: 'asc' } });

    // SELF-HEALING SEEDER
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
      items = await prisma.inventoryItem.findMany({ orderBy: { name: 'asc' } });
    }

    // Map database columns correctly if case was altered
    const mapped = items.map((i) => ({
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

  } catch (e: unknown) {
    console.error("[Inventory GET Err]", e);
    return NextResponse.json(
      { error: "Internal Fault", details: process.env.NODE_ENV !== "production" ? (e as Error).message : undefined },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  const session = await auth();
  if (session?.user?.role !== "ADMIN" && session?.user?.role !== "SUPER_ADMIN") return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const json = await req.json();
    const result = inventoryCreateSchema.safeParse(json);

    if (!result.success) {
      return NextResponse.json(
        { error: "Validation failed", details: result.error.format() },
        { status: 400 }
      );
    }

    const data = result.data;
    const sku = data.sku || `ITEM-${Date.now()}`;

    const created = await prisma.inventoryItem.create({
      data: {
        sku,
        name: data.name,
        category: data.category,
        quantity: data.quantity,
        minQuantity: data.minQuantity,
        unit: data.unit,
        location: data.location || null,
        cost: data.cost,
      },
    });

    return NextResponse.json({ success: true, sku: created.sku });
  } catch (e: unknown) {
    console.error("[Inventory POST Err]", e);
    return NextResponse.json(
      { error: "Write Fail", details: process.env.NODE_ENV !== "production" ? (e as Error).message : undefined },
      { status: 400 }
    );
  }
}

export async function PATCH(req: Request) {
  const session = await auth();
  if (session?.user?.role !== "ADMIN" && session?.user?.role !== "SUPER_ADMIN") return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const json = await req.json();
    const result = inventoryUpdateSchema.safeParse(json);

    if (!result.success) {
      return NextResponse.json(
        { error: "Validation failed", details: result.error.format() },
        { status: 400 }
      );
    }

    const { id, ...data } = result.data;

    const updated = await prisma.inventoryItem.update({
      where: { id },
      data,
    });

    return NextResponse.json({ success: true, item: updated });
  } catch (e: unknown) {
    console.error("[Inventory PATCH Err]", e);
    return NextResponse.json(
      { error: "Update Fail", details: process.env.NODE_ENV !== "production" ? (e as Error).message : undefined },
      { status: 400 }
    );
  }
}

export async function DELETE(req: Request) {
  const session = await auth();
  if (session?.user?.role !== "ADMIN" && session?.user?.role !== "SUPER_ADMIN") return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json({ error: "Missing id parameter" }, { status: 400 });
    }

    await prisma.inventoryItem.delete({ where: { id } });

    return NextResponse.json({ success: true });
  } catch (e: unknown) {
    console.error("[Inventory DELETE Err]", e);
    return NextResponse.json(
      { error: "Delete Fail", details: process.env.NODE_ENV !== "production" ? (e as Error).message : undefined },
      { status: 400 }
    );
  }
}
