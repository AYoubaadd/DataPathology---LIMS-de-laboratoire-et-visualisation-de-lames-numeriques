"use client";

import { useState, useRef, useCallback } from "react";

function analyzeImageQuality(imageUrl) {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
img.onload = () => {
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");

  const maxSize = 400;
  const scale = Math.min(1, maxSize / Math.max(img.width, img.height));
  canvas.width = img.width * scale;
  canvas.height = img.height * scale;
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

  const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const data = imageData.data;
  const pixels = canvas.width * canvas.height;

  // --- Brightness ---
  let brightnessSum = 0;
  for (let i = 0; i < data.length; i += 4) {
    const gray = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
    brightnessSum += gray;
  }
  const brightness = brightnessSum / pixels;

  // --- Contrast ---
  let varianceSum = 0;
  for (let i = 0; i < data.length; i += 4) {
    const gray = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
    varianceSum += (gray - brightness) ** 2;
  }
  const contrast = Math.sqrt(varianceSum / pixels);

  // --- Sharpness ---
  const w = canvas.width;
  const h = canvas.height;
  const gray = new Float32Array(pixels);

  for (let i = 0, j = 0; i < data.length; i += 4, j++) {
    gray[j] = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
  }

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

  // --- Noise ---
  let noiseSum = 0;
  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      const idx = y * w + x;
      const diff = gray[idx] - gray[idx - 1];
      noiseSum += diff * diff;
    }
  }

  const noise = noiseSum / (pixels * contrast || 1);

  // --- Issues ---
  const issues = [];
  if (brightness < 30) issues.push("trop sombre");
  if (brightness > 240) issues.push("trop claire / surexposée");
  if (contrast < 20) issues.push("contraste faible");
  if (sharpness < 15) issues.push("floue");
  if (noise > 2.5) issues.push("bruitée");

  const quality = issues.length === 0 ? "bonne" : "mauvaise";

  // --- SCORE DATAPATHOLOGY ---
  function normalize(value, min, max) {
    return Math.max(0, Math.min(1, (value - min) / (max - min)));
  }

  const brightnessScore = 1 - Math.abs(brightness - 128) / 128;
  const contrastScore = normalize(contrast, 10, 80);
  const sharpnessScore = normalize(sharpness, 10, 100);
  const noiseScore = 1 - normalize(noise, 0, 5);

  const dataPathologyScore =
    0.25 * brightnessScore +
    0.25 * contrastScore +
    0.35 * sharpnessScore +
    0.15 * noiseScore;

  const scorePercent = Math.round(dataPathologyScore * 100);

  resolve({
    quality,
    issues,
    metrics: {
      brightness: Math.round(brightness),
      contrast: Math.round(contrast),
      sharpness: Math.round(sharpness),
      noise: Number(noise.toFixed(2)),
    },
    score: isNaN(scorePercent) ? 0 : scorePercent,
  });
};
    img.onerror = () => {
      resolve({ quality: "mauvaise", issues: ["impossible de lire l'image"], metrics: {} });
    };
    img.src = imageUrl;
  });

}



export default function ControleQualitePage() {
  const [uploadedImage, setUploadedImage] = useState(null);
  const [classification, setClassification] = useState(null);
  const [analysisDetails, setAnalysisDetails] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [history, setHistory] = useState([]);
  const [isDragging, setIsDragging] = useState(false);
  const [fileName, setFileName] = useState("");
  const fileInputRef = useRef(null);

  const handleFile = async (file) => {
    if (file && file.type.startsWith("image/")) {
      const reader = new FileReader();
      reader.onload = async (e) => {
        const imageUrl = e.target.result;
        setUploadedImage(imageUrl);
        setFileName(file.name);
        setClassification(null);
        setAnalysisDetails(null);
        setIsAnalyzing(true);

        const result = await analyzeImageQuality(imageUrl);
        setClassification(result.quality);
        setAnalysisDetails(result);
        setIsAnalyzing(false);

        const newEntry = {
          id: Date.now(),
          fileName: file.name,
          image: imageUrl,
          quality: result.quality,
          issues: result.issues,
          metrics: result.metrics,
          date: new Date().toLocaleString(),
          score: result.score,
        };
        setHistory((prev) => [newEntry, ...prev ]);
      };
      reader.readAsDataURL(file);
    } else {
      alert("Veuillez sélectionner un fichier image valide.");
    }
  };

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  }, []);

  const handleDragOver = useCallback((e) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleFileInput = (e) => {
    const file = e.target.files[0];
    if (file) handleFile(file);
  };

  const resetUpload = () => {
    setUploadedImage(null);
    setFileName("");
    setClassification(null);
    setAnalysisDetails(null);
    setIsAnalyzing(false);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const removeFromHistory = (id) => {
    setHistory((prev) => prev.filter((item) => item.id !== id));
  };

  return (
    <div className="p-6 text-gray-600 bg-blue-50 min-h-screen">
      {/* HEADER */}
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-800">Contrôle Qualité</h1>
          <p className="mt-1 text-sm text-gray-500">
            Upload d&apos;une image — l&apos;application analyse automatiquement la qualité
          </p>
          <p className="text-xs mt-1 text-gray-400">
            L&apos;analyse évalue la luminosité, le contraste, la netteté et le bruit pour classer l&apos;image.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* UPLOAD & ANALYSIS SECTION */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-300 p-6">
          <h2 className="text-lg font-bold text-gray-800 mb-4">
            Analyse Automatique
          </h2>

          {!uploadedImage ? (
            <div
              onDrop={handleDrop}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onClick={() => fileInputRef.current?.click()}
              className={`border-2 border-dashed rounded-xl p-10 text-center cursor-pointer transition-all duration-200 ${
                isDragging
                  ? "border-blue-600 bg-blue-600/5"
                  : "border-gray-300 hover:border-gray-400 hover:bg-gray-50"
              }`}
            >
              <div className="text-5xl mb-4">📤</div>
              <p className="text-sm font-medium text-gray-700 mb-1">
                Glissez-déposez une image ici
              </p>
              <p className="text-xs text-gray-500 mb-4">
                ou cliquez pour parcourir
              </p>
              <p className="text-xs text-gray-400">
                Formats acceptés : JPG, PNG, GIF, WEBP
              </p>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileInput}
                className="hidden"
              />
            </div>
          ) : (
            <div className="space-y-4">
              {/* IMAGE PREVIEW */}
              <div className="relative rounded-lg border border-gray-300 overflow-hidden bg-gray-50">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={uploadedImage}
                  alt="Aperçu"
                  className="w-full max-h-80 object-contain mx-auto"
                />
                <button
                  onClick={resetUpload}
                  className="absolute top-2 right-2 bg-white/90 hover:bg-white text-gray-700 rounded-full w-8 h-8 flex items-center justify-center shadow-md transition"
                  title="Supprimer"
                >
                  ✕
                </button>
              </div>

              <p className="text-sm text-gray-600">
                <span className="font-medium">Fichier :</span> {fileName}
              </p>

              {/* ANALYSIS LOADING */}
              {isAnalyzing && (
                <div className="flex items-center gap-3 rounded-lg bg-gray-50 border border-gray-200 p-4">
                  <div className="w-5 h-5 border-2 border-gray-300 border-t-gray-800 rounded-full animate-spin" />
                  <p className="text-sm font-medium text-gray-700">
                    Analyse de la qualité en cours...
                  </p>
                </div>
              )}

              {/* ANALYSIS RESULT */}
              {!isAnalyzing && classification && analysisDetails && (
                <div
                  className={`rounded-lg border p-4 ${
                    classification === "bonne"
                      ? "bg-green-50 border-green-200"
                      : "bg-red-50 border-red-200"
                  }`}
                >
                  <div className="flex items-center gap-2 mb-3">
                    <span className="text-xl">
                      {classification === "bonne" ? "✅" : "❌"}
                    </span>
                    <p
                      className={`text-sm font-bold ${
                        classification === "bonne"
                          ? "text-gray-800"
                          : "text-gray-700"
                      }`}
                    >
                      Image classifiée comme{" "}
                      {classification === "bonne"
                        ? "bonne qualité"
                        : "mauvaise qualité"}
                    </p>
                  </div>
                  <div className="mb-3">
                      <p className="text-xs font-semibold text-gray-700 uppercase mb-1">
                        Score DataPathology
                      </p>
                      <div className="flex items-center gap-2">
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div
                            className={`h-2 rounded-full ${
                              analysisDetails.score > 70
                                ? "bg-green-500"
                                : analysisDetails.score > 40
                                ? "bg-yellow-400"
                                : "bg-red-500"
                            }`}
                            style={{ width: `${analysisDetails.score}%` }}
                          />
                        </div>
                        <span className="text-sm font-bold text-gray-800">
                          {analysisDetails.score}%
                        </span>
                      </div>
                    </div>

                  {analysisDetails.issues.length > 0 && (
                    <div className="mb-3">
                      <p className="text-xs font-semibold text-gray-700 uppercase mb-1">
                        Problèmes détectés :
                      </p>
                      <ul className="list-disc list-inside text-sm text-gray-700">
                        {analysisDetails.issues.map((issue, idx) => (
                          <li key={idx}>{issue}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div className="bg-white/60 rounded p-2">
                      <span className="text-gray-500">Luminosité</span>
                      <p className="font-semibold text-gray-800">
                        {analysisDetails.metrics.brightness}
                      </p>
                    </div>
                    <div className="bg-white/60 rounded p-2">
                      <span className="text-gray-500">Contraste</span>
                      <p className="font-semibold text-gray-800">
                        {analysisDetails.metrics.contrast}
                      </p>
                    </div>
                    <div className="bg-white/60 rounded p-2">
                      <span className="text-gray-500">Netteté</span>
                      <p className="font-semibold text-gray-800">
                        {analysisDetails.metrics.sharpness}
                      </p>
                    </div>
                    <div className="bg-white/60 rounded p-2">
                      <span className="text-gray-500">Bruit</span>
                      <p className="font-semibold text-gray-800">
                        {analysisDetails.metrics.noise}
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* HISTORY SECTION */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-300 p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-gray-800">
              Historique ({history.length})
            </h2>
            {history.length > 0 && (
              <button
                onClick={() => setHistory([])}
                className="text-xs text-blue-600 hover:text-blue-700 font-medium transition"
              >
                Tout effacer
              </button>
            )}
          </div>

          {history.length === 0 ? (
            <div className="text-center py-12 text-gray-400">
              <div className="text-4xl mb-3">📝</div>
              <p className="text-sm">Aucune image analysée pour le moment</p>
              <p className="text-xs mt-1">
                Les images analysées apparaîtront ici
              </p>
            </div>
          ) : (
            <div className="space-y-3 max-h-[500px] overflow-y-auto pr-1">
              {history.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center gap-3 rounded-lg border border-gray-200 p-3 hover:bg-gray-50 transition"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={item.image}
                    alt={item.fileName}
                    className="w-14 h-14 rounded-lg object-cover border border-gray-200 flex-shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-800 truncate">
                      {item.fileName}
                    </p>
                    <p className="text-xs text-gray-500">{item.date}</p>
                    <p className="text-xs text-gray-600 truncate">
                      Score: {item.score}%
                    </p>
                    {item.issues.length > 0 && (
                      <p className="text-xs text-gray-600 truncate">
                        {item.issues.join(", ")}
                      </p>
                      
                    )}
                  </div>
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ${
                      item.quality === "bonne"
                        ? "bg-green-100 text-green-800"
                        : "bg-red-50 text-red-700"
                    }`}
                  >
                    {item.quality === "bonne" ? "✅" : "❌"}
                    {item.quality === "bonne" ? "Bonne" : "Mauvaise"}
                  </span>
                  <button
                    onClick={() => removeFromHistory(item.id)}
                    className="text-gray-400 hover:text-gray-500 transition text-sm"
                    title="Supprimer"
                  >
                    🗑️
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

