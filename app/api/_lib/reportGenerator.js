import fs from "fs";
import path from "path";
import { jsPDF } from "jspdf";
import { REPORTS_DIR } from "./storage.js";

function sanitize(value) {
  return String(value).replace(/[^a-zA-Z0-9_-]/g, "_").slice(0, 40);
}

async function generateReport(slide, annotations = []) {
  const result = slide.result ?? {};
  const hrd = result.hrd ?? {};
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const left = 48;
  let y = 46;

  doc.setFillColor(13, 110, 253);
  doc.rect(0, 0, 595, 58, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(18);
  doc.text("DataPathology", left, 34);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.text("BRCA & HRD Analysis Report", left + 132, 34);

  y += 32;
  doc.setTextColor(15, 17, 23);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(14);
  doc.text("Slide Information", left, y);
  y += 18;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);

  const lines = [
    `Slide: ${slide.name ?? "-"}`,
    `Analysis ID: ${slide.id ?? "-"}`,
    `Scanner: ${slide.scanner ?? "-"}`,
    `Magnification: ${slide.mag ?? "-"}`,
    `Analysis Date: ${result.analyzedAt ? new Date(result.analyzedAt).toLocaleString() : "-"}`,
    `BRCA Status: ${result.mutated ? "BRCA1/2 MUTATED" : "BRCA WILD-TYPE"}`,
    `Confidence: ${result.confidence ? `${(result.confidence * 100).toFixed(1)}%` : "-"}`,
    `AUC: ${result.auc ?? "-"}`,
    `HRD Status: ${hrd.positive ? "HRD POSITIVE" : "HRD NEGATIVE"}`,
    `HRD Score: ${hrd.score ?? "-"}`,
    `LOH: ${hrd.loh ?? "-"}  TAI: ${hrd.tai ?? "-"}  LST: ${hrd.lst ?? "-"}`,
    `Annotations: ${annotations.length}`,
  ];

  lines.forEach((line) => {
    doc.text(line, left, y);
    y += 15;
  });

  if (hrd.interpretation) {
    y += 10;
    doc.setFont("helvetica", "bold");
    doc.text("Clinical Interpretation", left, y);
    y += 14;
    doc.setFont("helvetica", "normal");
    const wrapped = doc.splitTextToSize(hrd.interpretation, 500);
    doc.text(wrapped, left, y);
    y += wrapped.length * 13;
  }

  if (annotations.length) {
    y += 12;
    doc.setFont("helvetica", "bold");
    doc.text("Annotations", left, y);
    y += 14;
    doc.setFont("helvetica", "normal");
    annotations.slice(0, 20).forEach((annotation, index) => {
      const line = `#${index + 1} ${annotation.class ?? "-"} (${annotation.type ?? "-"})`;
      doc.text(line, left, y);
      y += 13;
    });
  }

  const filename = `DataPathology_Report_${sanitize(slide.name)}_${Date.now()}.pdf`;
  const filepath = path.join(REPORTS_DIR, filename);
  fs.writeFileSync(filepath, Buffer.from(doc.output("arraybuffer")));
  return { filename, filepath };
}

export { generateReport };
