import { NextResponse } from "next/server";
import { analyzeSlide, getSlide } from "../../_lib/slides-store.js";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(_request, { params }) {
  const { id } = await params;
  const slide = getSlide(id);
  if (!slide) {
    return NextResponse.json({ error: "Slide not found" }, { status: 404 });
  }

  try {
    const result = await analyzeSlide(slide);
    return NextResponse.json({ success: true, result });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
