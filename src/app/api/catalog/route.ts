import { NextResponse } from "next/server";
import { publicCatalog } from "@/features/catalog/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const headers = { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=120" };
  try {
    return NextResponse.json(await publicCatalog(), { headers });
  } catch (error) {
    console.error("Public catalog fetch failed", error instanceof Error ? error.name : "unknown");
    return NextResponse.json({ message: "Catalog temporarily unavailable" }, { status: 503, headers: { "Cache-Control": "no-store" } });
  }
}
