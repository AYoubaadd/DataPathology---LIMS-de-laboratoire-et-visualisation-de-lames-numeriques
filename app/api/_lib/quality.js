import sharp from "sharp";

/**
 * Analyse la qualité d'une image depuis son chemin de fichier.
 * Utilise Sharp pour extraire les pixels bruts et calculer :
 * - luminosité moyenne (grayscale)
 * - contraste (écart-type)
 * - netteté (Sobel edge magnitude moyenne)
 * - bruit (approximation SNR)
 *
 * Retourne un objet { quality, issues, metrics } compatible
 * avec l'analyse client existante dans controle-qualite/page.js
 */
export async function analyzeImageQuality(filepath) {
  try {
    // Charger l'image et la redimensionner pour analyse rapide (max 400px)
    const { data, info } = await sharp(filepath, { page: 0 })
      .resize(400, 400, { fit: "inside", withoutEnlargement: true })
      .raw()
      .ensureAlpha()
      .toBuffer({ resolveWithObject: true });

    const w = info.width;
    const h = info.height;
    const pixels = w * h;

    // --- 1. Luminosité & grayscale ---
    const gray = new Float32Array(pixels);
    let brightnessSum = 0;

    for (let i = 0, j = 0; i < data.length; i += 4, j++) {
      const g = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
      gray[j] = g;
      brightnessSum += g;
    }
    const brightness = brightnessSum / pixels;

    // --- 2. Contraste (écart-type) ---
    let varianceSum = 0;
    for (let i = 0; i < pixels; i++) {
      varianceSum += (gray[i] - brightness) ** 2;
    }
    const contrast = Math.sqrt(varianceSum / pixels);

    // --- 3. Netteté (Sobel) ---
    let edgeSum = 0;
    let edgeCount = 0;
    for (let y = 1; y < h - 1; y++) {
      for (let x = 1; x < w - 1; x++) {
        const idx = y * w + x;
        const gx =
          -1 * gray[idx - w - 1] +
          1 * gray[idx - w + 1] +
          -2 * gray[idx - 1] +
          2 * gray[idx + 1] +
          -1 * gray[idx + w - 1] +
          1 * gray[idx + w + 1];
        const gy =
          -1 * gray[idx - w - 1] +
          -2 * gray[idx - w] +
          -1 * gray[idx - w + 1] +
          1 * gray[idx + w - 1] +
          2 * gray[idx + w] +
          1 * gray[idx + w + 1];
        const magnitude = Math.sqrt(gx * gx + gy * gy);
        edgeSum += magnitude;
        edgeCount++;
      }
    }
    const sharpness = edgeCount > 0 ? edgeSum / edgeCount : 0;

    // --- 4. Bruit (approximation) ---
    let noiseSum = 0;
    for (let y = 1; y < h - 1; y++) {
      for (let x = 1; x < w - 1; x++) {
        const idx = y * w + x;
        const diff = gray[idx] - gray[idx - 1];
        noiseSum += diff * diff;
      }
    }
    const noise = noiseSum / (pixels * contrast || 1);

    // --- Seuils ---
    const isTooDark = brightness < 30;
    const isTooBright = brightness > 240;
    const isLowContrast = contrast < 20;
    const isBlurry = sharpness < 15;
    const isNoisy = noise > 2.5;

    const issues = [];
    if (isTooDark) issues.push("trop sombre");
    if (isTooBright) issues.push("trop claire / surexposée");
    if (isLowContrast) issues.push("contraste faible");
    if (isBlurry) issues.push("floue");
    if (isNoisy) issues.push("bruitée");

    const quality = issues.length === 0 ? "bonne" : "mauvaise";

    return {
      quality,
      issues,
      metrics: {
        brightness: Math.round(brightness),
        contrast: Math.round(contrast),
        sharpness: Math.round(sharpness),
        noise: Number(noise.toFixed(2)),
      },
    };
  } catch (err) {
    console.error("Quality analysis error:", err);
    return {
      quality: "mauvaise",
      issues: ["impossible d'analyser l'image"],
      metrics: {},
    };
  }
}

