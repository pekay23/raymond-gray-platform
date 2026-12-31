import { NextResponse } from "next/server";
import { readPublishedVehiclePricing } from "@/server/services/vehicle-public-pricing";

export async function GET() {
  const pricing = await readPublishedVehiclePricing();
  if (!pricing) return NextResponse.json({ available: false, rates: [] },
    { status: 503, headers: { "Cache-Control": "no-store" } });
  return NextResponse.json(pricing, { headers: { "Cache-Control": "public, s-maxage=30, max-age=0" } });
}
