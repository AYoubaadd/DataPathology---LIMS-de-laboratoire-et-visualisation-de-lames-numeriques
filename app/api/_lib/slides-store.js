import { createRequire } from "module";
import { withLock } from "./mutex.js";

const require = createRequire(import.meta.url);
const analyzer = require("./analyzer.js");

const slides = globalThis.__breastCancerSlides ?? new Map();

if (!globalThis.__breastCancerSlides) {
  slides.set("demo-brca1", {
    id: "demo-brca1",
    name: "MA-HGOC-0042-BRCA1mut.svs",
    size: "1.4 GB",
    stain: "H&E",
    mag: "40×",
    scanner: "Philips UFS",
    seed: 42,
    demo: true,
    viewMode: "image",
    imageUrl: "/assets/demo_hgoc_he.jpg",
    cohort: "Moroccan HGOC Cohort",
    institution: "CHU Ibn Rushd, Casablanca",
    uploadedAt: new Date().toISOString(),
  });
  slides.set("demo-brca2", {
    id: "demo-brca2",
    name: "MA-HGOC-0107-BRCAwt.svs",
    size: "1.1 GB",
    stain: "H&E",
    mag: "40×",
    scanner: "Philips UFS",
    seed: 99,
    demo: true,
    viewMode: "image",
    imageUrl: "/assets/demo_hgoc_he_2.jpg",
    cohort: "Moroccan HGOC Cohort",
    institution: "CHU Ibn Rushd, Casablanca",
    uploadedAt: new Date().toISOString(),
  });
  slides.set("demo-brca3", {
    id: "demo-brca3",
    name: "MA-HGOC-0215-BRCA2mut.svs",
    size: "980 MB",
    stain: "H&E",
    mag: "40×",
    scanner: "Leica GT450",
    seed: 157,
    demo: true,
    viewMode: "image",
    imageUrl: "/assets/demo_hgoc_he_3.jpg",
    cohort: "Moroccan HGOC Cohort",
    institution: "Institut National d'Oncologie, Rabat",
    uploadedAt: new Date().toISOString(),
  });
  globalThis.__breastCancerSlides = slides;
}

function slidePublic(slide) {
  return {
    id: slide.id,
    name: slide.name,
    size: slide.size,
    stain: slide.stain,
    mag: slide.mag,
    scanner: slide.scanner,
    seed: slide.seed,
    demo: slide.demo,
    analyzed: !!slide.result,
    uploadedAt: slide.uploadedAt,
    viewMode: slide.viewMode,
    tileUrl: slide.tileUrl ?? null,
    imageUrl: slide.imageUrl ?? null,
    message: slide.message ?? null,
    backend: slide.backend ?? null,
    openslide: slide.openslide ?? null,
    cohort: slide.cohort ?? null,
    institution: slide.institution ?? null,
    result: slide.result ?? null,
    quality: slide.quality ?? null,
  };
}

function fmtBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 ** 2) return `${(bytes / 1024).toFixed(1)} KB`;
  if (bytes < 1024 ** 3) return `${(bytes / 1024 ** 2).toFixed(1)} MB`;
  return `${(bytes / 1024 ** 3).toFixed(2)} GB`;
}

function getSlidesMap() {
  return slides;
}

function getSlide(id) {
  return slides.get(id) ?? null;
}



export async function setSlide(id, slide) {
  return withLock(async () => {
    await db.put(id, slide);
  });
}

function deleteSlide(id) {
  return slides.delete(id);
}

async function analyzeSlide(slide) {
  const result = await analyzer.analyze(slide);
  slide.result = result;
  slides.set(slide.id, slide);
  return result;
}

export { analyzeSlide, deleteSlide, fmtBytes, getSlide, getSlidesMap, setSlide, slidePublic };
