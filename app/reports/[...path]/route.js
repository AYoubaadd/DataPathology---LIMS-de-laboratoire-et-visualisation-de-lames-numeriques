import fs from "fs";
import path from "path";
import { NextResponse } from "next/server";
import { REPORTS_DIR } from "../../api/_lib/storage.js";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(_request, { params }) {
  const { path: segments } = await params;
  const filepath = path.join(REPORTS_DIR, ...segments);

  if (!fs.existsSync(filepath)) {
    return new NextResponse("Not found", { status: 404 });
  }

  return new NextResponse(fs.readFileSync(filepath), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `inline; filename="${path.basename(filepath)}"`,
      "Cache-Control": "no-store",
    },
  });
}
