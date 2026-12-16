import { NextResponse } from "next/server";
import { getHistory, HISTORY_DEFS, RANGE_DAYS } from "@/lib/market";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const range = searchParams.get("range") ?? "3m";
  const rawSeries = searchParams.get("series") ?? "geram18";
  const seriesIds = rawSeries
    .split(",")
    .map((item) => item.trim())
    .filter((item) => item in HISTORY_DEFS)
    .slice(0, 4);

  if (!seriesIds.length) {
    return NextResponse.json(
      { ok: false, error: "سری داده نامعتبر است", fetchedAt: new Date().toISOString() },
      { status: 400 },
    );
  }

  const safeRange = range in RANGE_DAYS ? range : "3m";

  try {
    const payload = await getHistory(seriesIds, safeRange);
    return NextResponse.json(payload, {
      headers: { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300" },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "خطای نامشخص";
    return NextResponse.json(
      { ok: false, error: message, fetchedAt: new Date().toISOString() },
      { status: 503 },
    );
  }
}
