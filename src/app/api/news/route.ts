import { NextResponse } from "next/server";
import { getNews } from "@/lib/market";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const payload = await getNews();
    return NextResponse.json(payload, {
      headers: { "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600" },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "خطای نامشخص";
    return NextResponse.json(
      { ok: false, error: message, fetchedAt: new Date().toISOString() },
      { status: 503 },
    );
  }
}
