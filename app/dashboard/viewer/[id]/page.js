"use client";

import { useParams } from "next/navigation";

export default function ViewerLegacy() {
  const params = useParams();
  const slideId = typeof params?.id === "string" ? params.id : "";

  return (
    <iframe
      title="EGFR Detection Viewer"
      src={slideId ? `/viewer-legacy.html?slideId=${encodeURIComponent(slideId)}` : "/viewer-legacy.html"}
      style={{
        width: "100%",
        height: "100vh",
        border: "0",
        display: "block",
        background: "transparent",
      }}
    />
  );
}
