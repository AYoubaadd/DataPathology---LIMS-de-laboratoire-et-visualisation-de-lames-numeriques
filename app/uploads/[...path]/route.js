import fs from "fs";
import path from "path";
import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const CONTENT_TYPES = {
  ".svs": "application/octet-stream",
  ".tiff": "image/tiff",
  ".tif": "image/tiff",
  ".ndpi": "application/octet-stream",
  ".scn": "application/octet-stream",
  ".mrxs": "application/octet-stream",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".dzi": "application/xml",
  ".xml": "application/xml",
};

export async function GET(_request, { params }) {
  const { path: segments } = await params;

  const baseDir = path.join(process.cwd(), ".runtime-data", "uploads");
  const filepath = path.join(baseDir, ...segments);

  // Security: prevent directory traversal
  const resolved = path.resolve(filepath);
  const resolvedBase = path.resolve(baseDir);
  if (!resolved.startsWith(resolvedBase)) {
    return new NextResponse("Forbidden", { status: 403 });
  }

  if (!fs.existsSync(filepath) || fs.statSync(filepath).isDirectory()) {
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

