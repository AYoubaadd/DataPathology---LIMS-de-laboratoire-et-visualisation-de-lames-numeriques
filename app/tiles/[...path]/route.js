import fs from "fs";
import path from "path";
import { NextResponse } from "next/server";
import { fetchOpenSlideTile } from "../../api/_lib/openslide.js";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const CONTENT_TYPES = {
  ".dzi": "application/xml",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".xml": "application/xml",
};

export async function GET(_request, { params }) {
  const { path: segments } = await params;

  // Try multiple base directories
  const baseDirs = [
    path.join(process.cwd(), ".runtime-data", "tiles"),
    path.join(process.cwd(), "app", "api", "tiles"),
  ];

  let filepath = null;
  for (const baseDir of baseDirs) {
    const candidate = path.join(baseDir, ...segments);
    if (fs.existsSync(candidate)) {
      filepath = candidate;
      break;
    }
    // Fallback: old Sharp naming used .dzi_files instead of _files
    const altSegments = segments.map((s) =>
      s.endsWith("_files") ? s.replace(/_files$/, ".dzi_files") : s
    );
    const altCandidate = path.join(baseDir, ...altSegments);
    if (fs.existsSync(altCandidate)) {
      filepath = altCandidate;
      break;
    }
  }

  if (!filepath) {
    const [slideId, maybeFilesDir, maybeLevel, maybeTileFile] = segments;
    const tileMatch =
      slideId &&
      maybeFilesDir &&
      maybeLevel &&
      maybeTileFile &&
      maybeFilesDir === `${slideId}_files`
        ? maybeTileFile.match(/^(\d+)_(\d+)\.(jpe?g|png)$/i)
        : null;

    if (tileMatch) {
      const [, col, row, format] = tileMatch;
      const response = await fetchOpenSlideTile(slideId, Number(maybeLevel), Number(col), Number(row), format.toLowerCase());
      if (response.ok) {
        return new NextResponse(response.buffer, {
          headers: {
            "Content-Type": response.contentType,
            "Cache-Control": "public, max-age=3600",
            "Access-Control-Allow-Origin": "*",
          },
        });
      }
    }

    return new NextResponse("Not found", { status: 404 });
  }

  const ext = path.extname(filepath).toLowerCase();
  return new NextResponse(fs.readFileSync(filepath), {
    headers: {
      "Content-Type": CONTENT_TYPES[ext] ?? "application/octet-stream",
      "Cache-Control": "public, max-age=3600",
      "Access-Control-Allow-Origin": "*",
    },
  });
}
