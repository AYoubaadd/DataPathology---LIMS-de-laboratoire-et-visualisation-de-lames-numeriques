import fs from "fs";
import path from "path";
import crypto from "crypto";
import { NextResponse } from "next/server";
import { TILES_DIR, UPLOADS_DIR } from "../_lib/storage";
import { fmtBytes, setSlide, slidePublic } from "../_lib/slides-store";
import { tryOpenSlidePreview } from "../_lib/openslide";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// formats
const WSI_EXTS = new Set([".svs", ".ndpi", ".scn", ".mrxs", ".tif", ".tiff"]);
const IMG_EXTS = new Set([".png", ".jpg", ".jpeg"]);

export async function POST(request) {
  try {
    const form = await request.formData();
    const file = form.get("slide");

    if (!file || typeof file === "string") {
      return NextResponse.json({ error: "No file" }, { status: 400 });
    }

    const ext = path.extname(file.name).toLowerCase();
    const id = crypto.randomUUID();

    const safeBase = path
      .basename(file.name, ext)
      .replace(/[^a-zA-Z0-9._-]/g, "_")
      .slice(0, 40);

    const filename = `${id}_${safeBase}${ext}`;
    const filepath = path.join(UPLOADS_DIR, filename);

    // 🚀 SAFE STREAMING (IMPORTANT)
    const buffer = Buffer.from(await file.arrayBuffer());
    fs.writeFileSync(filepath, buffer);

    const stats = fs.statSync(filepath);

    const slide = {
      id,
      name: file.name,
      filename,
      size: fmtBytes(stats.size),
      stain: "H&E",
      mag: "40x",
      scanner: "Unknown",
      uploadedAt: new Date().toISOString(),
      tileUrl: null,
      imageUrl: null,
      viewMode: "unknown",
      backend: null,
      message: null,
    };

    // =========================
    // 🧬 WSI = OpenSlide ONLY
    // =========================
    if (WSI_EXTS.has(ext)) {
      const preview = await tryOpenSlidePreview(filepath, id);

      if (preview.opened) {
        slide.tileUrl = preview.tileUrl;
        slide.imageUrl = preview.imageUrl;
        slide.viewMode = preview.dziReady ? "dzi" : "image";
        slide.backend = "openslide-python";
        slide.message = preview.message;
      } else {
        slide.viewMode = "error";
        slide.message = preview.message;
      }
    }

    // =========================
    // 🖼️ Images normales
    // =========================
    else if (IMG_EXTS.has(ext)) {
      slide.imageUrl = `/uploads/${filename}`;
      slide.viewMode = "image";
      slide.backend = "static-image";
    }

    // =========================
    // 💾 SAVE
    // =========================
    setSlide(id, slide);

    return NextResponse.json({
      success: true,
      slide: slidePublic(slide),
      viewMode: slide.viewMode,
      tileUrl: slide.tileUrl,
      imageUrl: slide.imageUrl,
      message: slide.message,
    });

  } catch (err) {
    return NextResponse.json(
      { error: err.message || "Upload failed" },
      { status: 500 }
    );
  }
}