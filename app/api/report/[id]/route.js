import { NextResponse } from "next/server";
import { generateReport } from "../../_lib/reportGenerator.js";
import { getSlide } from "../../_lib/slides-store.js";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request, { params }) {
  const { id } = await params;
  const slide = getSlide(id);
  if (!slide) {
    return NextResponse.json({ error: "Slide not found" }, { status: 404 });
  }

  try {
    const body = await request.json().catch(() => ({}));
    const report = await generateReport(slide, body.annotations ?? []);
    return NextResponse.json({
      success: true,
      reportUrl: `/reports/${report.filename}`,
    });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
