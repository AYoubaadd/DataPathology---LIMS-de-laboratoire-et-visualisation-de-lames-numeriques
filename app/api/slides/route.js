import { NextResponse } from "next/server";
import { getSlidesMap, slidePublic } from "../_lib/slides-store.js";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json({
    slides: [...getSlidesMap().values()].map(slidePublic),
  });
}
