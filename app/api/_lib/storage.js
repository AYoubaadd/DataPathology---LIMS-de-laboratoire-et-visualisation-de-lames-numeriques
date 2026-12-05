import fs from "fs";
import path from "path";

const DATA_DIR = path.join(process.cwd(), ".runtime-data");
const UPLOADS_DIR = path.join(DATA_DIR, "uploads");
const REPORTS_DIR = path.join(DATA_DIR, "reports");
const TILES_DIR = path.join(DATA_DIR, "tiles");

[DATA_DIR, UPLOADS_DIR, REPORTS_DIR, TILES_DIR].forEach((dir) => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
});

export { DATA_DIR, UPLOADS_DIR, REPORTS_DIR, TILES_DIR };
