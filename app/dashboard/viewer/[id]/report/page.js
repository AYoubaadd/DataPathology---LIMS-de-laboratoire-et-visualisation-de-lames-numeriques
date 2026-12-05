"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import "../viewer.css";

export default function ReportPage() {
  const { id } = useParams();
  const router = useRouter();
  const [macroscopicDescription, setMacroscopicDescription] = useState("");
  const [macroscopicObservations, setMacroscopicObservations] = useState("");
  const [finalHistopathologicalDiagnosis, setFinalHistopathologicalDiagnosis] = useState("");
  const [recommendationsComments, setRecommendationsComments] = useState("");
  const [internalNotes, setInternalNotes] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);

  const goBackToViewer = () => {
    router.push(`/dashboard/viewer/${id}`);
  };

  const generateReport = async () => {
    if (!finalHistopathologicalDiagnosis.trim()) {
      alert("Veuillez remplir tous les champs obligatoires");
      return;
    }

    setIsGenerating(true);

    // Simulation d'une génération de rapport
    setTimeout(() => {
      const reportData = {
        slideId: id,
        macroscopicDescription,
        macroscopicObservations,
        finalHistopathologicalDiagnosis,
        recommendationsComments,
        internalNotes,
        timestamp: new Date().toLocaleString("fr-FR"),
        egfrScore: 0.87,
        patchesAnalyzed: 9847,
        highAttentionPatches: 412,
      };

      // Créer un PDF ou télécharger les données
      const dataStr = JSON.stringify(reportData, null, 2);
      const dataBlob = new Blob([dataStr], { type: "application/json" });
      const url = URL.createObjectURL(dataBlob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `Compte_Rendu_${id}_${new Date().getTime()}.json`;
      link.click();

      setIsGenerating(false);
      alert("Compte rendu généré avec succès!");
      goBackToViewer();
    }, 1500);
  };

  return (
    <div className="wsi-viewer-wrapper">
      <div style={{
        height: "100vh",
        background: "var(--bg)",
        color: "var(--text)",
        fontFamily: "var(--font)",
        display: "flex",
        flexDirection: "column",
      }}>
        {/* HEADER */}
        <div style={{
          padding: "10px 16px",
          background: "var(--bg3)",
          borderBottom: "1px solid var(--border)",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}>
          <div style={{
            fontSize: "18px",
            fontWeight: "900",
            color: "var(--text)",
          }}>
            Compte rendu - WSI-{id}.svs
          </div>
          <button
            onClick={goBackToViewer}
            style={{
              padding: "6px 12px",
              background: "transparent",
              border: "1px solid var(--border)",
              borderRadius: "5px",
              color: "var(--text2)",
              cursor: "pointer",
              fontSize: "11px",
              transition: "all 0.15s",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = "var(--bg4)";
              e.currentTarget.style.color = "var(--text)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = "transparent";
              e.currentTarget.style.color = "var(--text2)";
            }}
          >
            ← Retour
          </button>
        </div>

        {/* CONTENT */}
        <div style={{
          flex: 1,
          overflow: "auto",
          padding: "16px",
          display: "flex",
          justifyContent: "center",
          alignItems: "flex-start",
        }}>
          <div style={{
            width: "100%",
            maxWidth: "900px",
            display: "flex",
            flexDirection: "column",
            gap: "20px",
          }}>
            {/* INFOS SLIDE */}
            <div style={{
              background: "var(--bg2)",
              border: "1px solid var(--border)",
              borderRadius: "8px",
              padding: "12px",
            }}>
              <div style={{
                fontSize: "13px",
                fontWeight: "900",
                color: "var(--text3)",
                textTransform: "uppercase",
                letterSpacing: "0.5px",
                marginBottom: "8px",
              }}>
                Informations du slide
              </div>
              <div style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: "12px",
                fontSize: "11px",
              }}>
                <div>
                  <div style={{ fontSize: "13px", color: "var(--text3)" }}>Fichier</div>
                  <div style={{ fontSize: "14px", fontWeight: "800", color: "var(--text)" }}>
                    WSI-{id}.svs
                  </div>
                </div>
                <div>
                  <div style={{ fontSize: "13px", color: "var(--text3)" }}>Score EGFR+</div>
                  <div style={{ fontSize: "14px", fontWeight: "800", color: "var(--purple2)" }}>
                    0.87
                  </div>
                </div>
              </div>
            </div>

            {/* FORM */}
            <div style={{
              display: "flex",
              flexDirection: "column",
              gap: "10px",
            }}>
              {/* DESCRIPTION MACROSCOPIQUE */}
              <div style={{
                display: "flex",
                flexDirection: "column",
                gap: "5px",
              }}>
                <label style={{
                  fontSize: "13px",
                  fontWeight: "900",
                  color: "var(--text3)",
                  textTransform: "uppercase",
                  letterSpacing: "0.5px",
                }}>
                  Description macroscopique
                </label>
                <textarea
                  value={macroscopicDescription}
                  onChange={(e) => setMacroscopicDescription(e.target.value)}
                  placeholder="Décrivez l'aspect macroscopique..."
                  style={{
                    padding: "8px",
                    background: "var(--bg3)",
                    border: "1px solid var(--border)",
                    borderRadius: "6px",
                    color: "var(--text)",
                    fontFamily: "var(--font)",
                    fontSize: "14px",
                    minHeight: "70px",
                    resize: "vertical",
                    outline: "none",
                  }}
                />
              </div>

              {/* OBSERVATIONS MACROSCOPIQUES */}
              <div style={{
                display: "flex",
                flexDirection: "column",
                gap: "5px",
              }}>
                <label style={{
                  fontSize: "13px",
                  fontWeight: "900",
                  color: "var(--text3)",
                  textTransform: "uppercase",
                  letterSpacing: "0.5px",
                }}>
                  Observations macrospiques
                </label>
                <textarea
                  value={macroscopicObservations}
                  onChange={(e) => setMacroscopicObservations(e.target.value)}
                  placeholder="Ajoutez les observations macroscopiques..."
                  style={{
                    padding: "8px",
                    background: "var(--bg3)",
                    border: "1px solid var(--border)",
                    borderRadius: "6px",
                    color: "var(--text)",
                    fontFamily: "var(--font)",
                    fontSize: "14px",
                    minHeight: "80px",
                    resize: "vertical",
                    outline: "none",
                  }}
                />
              </div>

              {/* DIAGNOSTIC HISTOPATHOLOGIQUE FINAL */}
              <div style={{
                display: "flex",
                flexDirection: "column",
                gap: "5px",
              }}>
                <label style={{
                  fontSize: "13px",
                  fontWeight: "900",
                  color: "var(--text3)",
                  textTransform: "uppercase",
                  letterSpacing: "0.5px",
                }}>
                  Diagnostique Histopathologique Final
                </label>
                <textarea
                  value={finalHistopathologicalDiagnosis}
                  onChange={(e) => setFinalHistopathologicalDiagnosis(e.target.value)}
                  placeholder="Saisissez le diagnostic histopathologique final..."
                  style={{
                    padding: "8px",
                    background: "var(--bg3)",
                    border: "1px solid var(--border)",
                    borderRadius: "6px",
                    color: "var(--text)",
                    fontFamily: "var(--font)",
                    fontSize: "14px",
                    minHeight: "60px",
                    resize: "vertical",
                    outline: "none",
                  }}
                />
              </div>

              {/* RECOMMENDATIONS / COMMENTAIRES */}
              <div style={{
                display: "flex",
                flexDirection: "column",
                gap: "5px",
              }}>
                <label style={{
                  fontSize: "13px",
                  fontWeight: "900",
                  color: "var(--text3)",
                  textTransform: "uppercase",
                  letterSpacing: "0.5px",
                }}>
                  Recommendations/Commentaires
                </label>
                <textarea
                  value={recommendationsComments}
                  onChange={(e) => setRecommendationsComments(e.target.value)}
                  placeholder="Ajoutez des recommandations ou commentaires..."
                  style={{
                    padding: "8px",
                    background: "var(--bg3)",
                    border: "1px solid var(--border)",
                    borderRadius: "6px",
                    color: "var(--text)",
                    fontFamily: "var(--font)",
                    fontSize: "14px",
                    minHeight: "60px",
                    resize: "vertical",
                    outline: "none",
                  }}
                />
              </div>

              {/* NOTES INTERNES */}
              <div style={{
                display: "flex",
                flexDirection: "column",
                gap: "5px",
              }}>
                <label style={{
                  fontSize: "13px",
                  fontWeight: "900",
                  color: "var(--text3)",
                  textTransform: "uppercase",
                  letterSpacing: "0.5px",
                }}>
                  Notes internes
                </label>
                <textarea
                  value={internalNotes}
                  onChange={(e) => setInternalNotes(e.target.value)}
                  placeholder="Ajoutez des notes internes..."
                  style={{
                    padding: "8px",
                    background: "var(--bg3)",
                    border: "1px solid var(--border)",
                    borderRadius: "6px",
                    color: "var(--text)",
                    fontFamily: "var(--font)",
                    fontSize: "14px",
                    minHeight: "80px",
                    resize: "vertical",
                    outline: "none",
                  }}
                />
              </div>
            </div>

            {/* BUTTONS */}
            <div style={{
              display: "flex",
              gap: "8px",
              justifyContent: "flex-end",
            }}>
              <button
                onClick={goBackToViewer}
                style={{
                  padding: "8px 16px",
                  background: "transparent",
                  border: "1px solid var(--border)",
                  borderRadius: "6px",
                  color: "var(--text2)",
                  cursor: "pointer",
                  fontSize: "14px",
                  fontWeight: "800",
                  transition: "all 0.15s",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = "var(--bg3)";
                  e.currentTarget.style.color = "var(--text)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = "transparent";
                  e.currentTarget.style.color = "var(--text2)";
                }}
              >
                Annuler
              </button>
              <button
                onClick={generateReport}
                disabled={isGenerating}
                style={{
                  padding: "8px 16px",
                  background: isGenerating
                    ? "var(--bg3)"
                    : "linear-gradient(135deg, var(--purple), var(--magenta))",
                  border: "none",
                  borderRadius: "6px",
                  color: isGenerating ? "var(--text2)" : "#fff",
                  cursor: isGenerating ? "default" : "pointer",
                  fontSize: "14px",
                  fontWeight: "900",
                  transition: "all 0.15s",
                  display: "flex",
                  alignItems: "center",
                  gap: "6px",
                }}
                onMouseEnter={(e) => {
                  if (!isGenerating) {
                    e.currentTarget.style.opacity = "0.9";
                  }
                }}
                onMouseLeave={(e) => {
                  if (!isGenerating) {
                    e.currentTarget.style.opacity = "1";
                  }
                }}
              >
                {isGenerating ? (
                  <>
                    <div style={{
                      width: "12px",
                      height: "12px",
                      border: "2px solid var(--text3)",
                      borderTop: "2px solid var(--purple2)",
                      borderRadius: "50%",
                      animation: "spin 1s linear infinite",
                    }} />
                    Génération...
                  </>
                ) : (
                  <>
                    <svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
                      <path d="M8 2v8M5 7l3 3 3-3M3 12h10" />
                    </svg>
                    Générer
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        <style>{`
          @keyframes spin {
            from { transform: rotate(0deg); }
            to { transform: rotate(360deg); }
          }
          textarea::placeholder {
            color: var(--text3);
          }
          textarea:focus {
            border-color: var(--purple2);
            background: var(--bg4);
          }
        `}</style>
      </div>
    </div>
  );
}
