import fs from "fs";
import path from "path";
import { NextResponse } from "next/server";
import { TILES_DIR, UPLOADS_DIR } from "../../_lib/storage.js";
import { deleteSlide, getSlide, slidePublic } from "../../_lib/slides-store.js";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(_request, { params }) {
  const { id } = await params;
  const slide = getSlide(id);
  if (!slide) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  return NextResponse.json({ slide: slidePublic(slide) });
}

export async function DELETE(_request, { params }) {
  const { id } = await params;
  const slide = getSlide(id);
  if (!slide) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  if (slide.filename) {
    const filepath = path.join(UPLOADS_DIR, slide.filename);
    if (fs.existsSync(filepath)) {
      fs.rmSync(filepath, { force: true });
    }
  }

  const tileDir = path.join(TILES_DIR, id);
  if (fs.existsSync(tileDir)) {
    fs.rmSync(tileDir, { recursive: true, force: true });
  }

  deleteSlide(id);
  return NextResponse.json({ success: true });
}
