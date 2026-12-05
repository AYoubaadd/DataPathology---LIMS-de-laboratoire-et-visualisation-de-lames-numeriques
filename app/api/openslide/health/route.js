import { NextResponse } from "next/server";
import { getOpenSlideHealth } from "../../_lib/openslide.js";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const health = await getOpenSlideHealth();
  const status = health.ok ? 200 : 503;

  return NextResponse.json(
    {
      service: "openslide",
      checkedAt: new Date().toISOString(),
      ...health,
    },
    { status }
  );
}
