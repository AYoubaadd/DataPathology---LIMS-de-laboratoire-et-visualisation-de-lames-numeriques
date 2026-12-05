"use client";

import { useState, useRef } from "react";
import jsPDF from "jspdf";
import SignatureCanvas from "react-signature-canvas";
import Image from "next/image";

export default function CasesPage() {
  const [cases, setCases] = useState([
    {
      id: "C001",
      patientId: "P001",
      medecinPrescripteur: "Dr. Bassem",
      serviceMedical: "Oncologie",
      antecedents: "Hypertension, Tabagisme",
      diagnosticInitial: "Masse pulmonaire suspecte",
      type: "Biopsie",
      date: "2026-04-01",
      status: "Terminé"
    },
    {
      id: "C002",
      patientId: "P002",
      medecinPrescripteur: "Dr. Leila",
      serviceMedical: "Dermatologie",
      antecedents: "Allergies cutanées",
      diagnosticInitial: "Nodule suspect",
      type: "Cytologie",
      date: "2026-04-02",
      status: "Terminé"
    },
    {
      id: "C003",
      patientId: "P003",
      medecinPrescripteur: "Dr. Karim",
      serviceMedical: "Oncologie",
      antecedents: "Diabète",
      diagnosticInitial: "Suspicion de tumeur",
      type: "Imagerie",
      date: "2026-04-10",
      status: "En cours"
    },
    {
      id: "C004",
      patientId: "P004",
      medecinPrescripteur: "Dr. Salma",
      serviceMedical: "Médecine interne",
      antecedents: "Asthme",
      diagnosticInitial: "Suspicion de pneumonie",
      type: "Radiologie",
      date: "2026-04-15",
      status: "En cours"

    }
  ]);

  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [showModal, setShowModal] = useState(false);

  const [newCase, setNewCase] = useState({
    patientId: "",
    medecinPrescripteur: "",
    serviceMedical: "",
    antecedents: "",
    diagnosticInitial: "",
    type: "",
    originAnatomique: "",
    dateHeurePrélèvement: "",
    dateReception: new Date().toISOString().split('T')[0],
    fixateur: "",
    volumeTaille: "",
    nbreContenants: "",
    etatReception: "",
    localisationStockageActuelle: "",
    note: ""
  });

  // Listes déroulantes
  const medecins = [
    "Dr. Ahmed Ali",
    "Dr. Bassem",
    "Dr. Leila",
    "Dr. Karim",
    "Dr. Salma",
    "Dr. Nadia",
    "Dr. Youssef",
    "Dr. Fatima"
  ];

  const typesExamen = [
    "Biopsie",
    "Cytologie",
    "Imagerie",
    "Radiologie",
    "Histopathologie",
    "Immunohistochimie",
    "Biologie moléculaire",
    "Microbiologie",
    "Hématologie",
    "Biochimie"
  ];

  const [signature, setSignature] = useState(null);
  const [generatedTicket, setGeneratedTicket] = useState(null);
  const [showWSIModal, setShowWSIModal] = useState(false);
  const [selectedCaseForWSI, setSelectedCaseForWSI] = useState(null);
  const [successMessage, setSuccessMessage] = useState(false);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [selectedCaseDetails, setSelectedCaseDetails] = useState(null);
  const sigRef = useRef(null);

  const casesPerPage = 3;

  // 🔍 FILTER
  const filteredCases = cases.filter((c) =>
    c.patientId.toLowerCase().includes(search.toLowerCase())
  );

  // 📄 PAGINATION
  const indexOfLast = currentPage * casesPerPage;
  const indexOfFirst = indexOfLast - casesPerPage;
  const currentCases = filteredCases.slice(indexOfFirst, indexOfLast);
  const totalPages = Math.ceil(filteredCases.length / casesPerPage);

  const generateBarcodeDataUrl = (value) => {
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    const width = 2;
    const height = 80;
    const chars = value.split("");
    const quietZone = width * 10;
    const pattern = chars
      .map((char) => char.charCodeAt(0).toString(2).padStart(8, "0"))
      .join("0");

    canvas.width = pattern.length * width + quietZone * 2;
    canvas.height = height;

    ctx.fillStyle = "white";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "black";

    let x = quietZone;
    for (const bit of pattern) {
      if (bit === "1") {
        ctx.fillRect(x, 0, width, height);
      }
      x += width;
    }

    return canvas.toDataURL("image/png");
  };

  const createTicket = (entry) => {
    const barcodeValue = `${entry.id}|${entry.patientId}|${entry.date}`;
    const barcodeDataUrl = generateBarcodeDataUrl(barcodeValue);
    setGeneratedTicket({ ...entry, barcodeDataUrl, barcodeValue });
  };

  // ➕ ADD CASE
  const handleAddCase = () => {
    if (!newCase.patientId || !newCase.medecinPrescripteur || !newCase.serviceMedical || !newCase.diagnosticInitial || !newCase.type) {
      alert("Remplir tous les champs obligatoires");
      return;
    }

    const id = "C" + Date.now().toString().slice(-6);
    const newEntry = {
      ...newCase,
      id,
    };

    setCases([newEntry, ...cases]);
    createTicket(newEntry);
    setShowModal(false);
    setNewCase({
      patientId: "",
      medecinPrescripteur: "",
      serviceMedical: "",
      antecedents: "",
      diagnosticInitial: "",
      type: "",
      originAnatomique: "",
      dateHeurePrélèvement: "",
      dateReception: new Date().toISOString().split('T')[0],
      fixateur: "",
      volumeTaille: "",
      nbreContenants: "",
      etatReception: "",
      localisationStockageActuelle: "",
      note: "",
      
    });
  };

  // ✍️ SIGNATURE SAVE
  const saveSignature = () => {
    if (!sigRef.current) return;

    if (sigRef.current.isEmpty && sigRef.current.isEmpty()) {
      alert("La signature est vide.");
      return;
    }

    let dataUrl = null;
    try {
      // prefer trimmed canvas to remove whitespace
      const canvas = sigRef.current.getTrimmedCanvas ? sigRef.current.getTrimmedCanvas() : sigRef.current.getCanvas ? sigRef.current.getCanvas() : null;
      if (canvas) {
        dataUrl = canvas.toDataURL('image/png');
      } else if (sigRef.current.toDataURL) {
        dataUrl = sigRef.current.toDataURL('image/png');
      }
    } catch (err) {
      if (sigRef.current.toDataURL) {
        dataUrl = sigRef.current.toDataURL('image/png');
      }
    }

    if (!dataUrl) {
      alert('Impossible de récupérer la signature.');
      return;
    }

    setSignature(dataUrl);
    setSuccessMessage(true);
    setTimeout(() => setSuccessMessage(false), 3000);
  };

  const clearSignature = () => {
    if (!sigRef.current) return;
    if (sigRef.current.clear) sigRef.current.clear();
    setSignature(null);
  };

  // 📄 PDF GENERATION
 const generatePDF = () => {
  const doc = new jsPDF();

  let y = 20;
  const gap = 7;
  const pageHeight = 280;

  // ✅ fonction pour gérer les pages
  const checkPage = (space = 10) => {
    if (y + space > pageHeight) {
      doc.addPage();
      y = 20;
    }
  };

  // ===== HEADER =====
  doc.setFont("helvetica", "bold");
  doc.setFontSize(18);
  doc.text("COMPTE RENDU ANATOMOPATHOLOGIQUE", 105, y, { align: "center" });

  y += 10;
  doc.setFontSize(10);
  doc.setFont("helvetica", "normal");
  doc.text(`Date: ${new Date().toLocaleDateString()}`, 150, y);

  // ===== IDENTIFIANTS =====
  y += 10;
  checkPage();

  doc.setFontSize(13);
  doc.setFont("helvetica", "bold");
  doc.text("1. Identifiants du Cas", 20, y);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(11);
  y += 8;

  const identifiants = [
    "ID Labo: CR2024-0001",
    "ID Clinique: DOSS_PAT_HOC_12345",
    "Type d'examen: Biopsie",
    "Date réception: 20/05/2024 10:30",
    "Date début analyse: 21/05/2024 09:00",
    "Date validation: 24/05/2024"
  ];

  identifiants.forEach(line => {
    checkPage();
    doc.text(line, 20, y);
    y += gap;
  });

  // ===== FONCTION TEXTE LONG =====
  const addSection = (title, text) => {
    checkPage();
    doc.setFont("helvetica", "bold");
    doc.text(title, 20, y);

    y += 8;
    doc.setFont("helvetica", "normal");

    const lines = doc.splitTextToSize(text, 170);

    lines.forEach(line => {
      checkPage();
      doc.text(line, 20, y);
      y += 6;
    });

    y += 4;
  };

  // ===== SECTIONS =====
  addSection("2. Informations Patient",
    "Nom: IBDAA\nPrénom: Zaki\nDate de naissance: 15/07/1968\nSexe: Féminin"
  );

  addSection("3. Prescripteur",
    "Médecin: Dr. Imad MALIK\nService: Chirurgie Générale\nÉtablissement: Clinique Akdital"
  );

  addSection("4. Informations Cliniques",
    "Présence d'une masse palpable dans le sein droit, suspecte de malignité.\nAntécédents familiaux de cancer du sein. Patiente sous traitement hormonal substitutif."
  );

  addSection("5. Description Macroscopique",
    "Fragment tissulaire irrégulier, brun-jaunâtre, mesurant 2.5 x 1.8 x 1.2 cm, de consistance ferme. Présence d'une zone plus dense de 1.0 cm.\nNombre de blocs: 4\nRéférences: B24-0001 A, B24-0001 B"
  );

  addSection("6. Description Microscopique",
    "Prolifération de cellules épithéliales atypiques infiltrant le stroma fibreux. Présence de mitoses et d'emboles vasculaires.\nLames consultées: 8\nColorations: HES, ER(+), PR(+), Her2(2+), Ki67(25%)\nComplément: FISH Her2 non amplifié"
  );

  addSection("7. Diagnostic Final",
    "Carcinome canalaire infiltrant du sein droit, grade II (SBR), pT2 pN1a M0 (Stade IIB).\nCode CIM-O: C50.9\nRecommandations: Bilan d'extension recommandé avec suivi clinique et radiologique."
  );

  // ===== SIGNATURE =====
  checkPage(30);

  doc.setFont("helvetica", "bold");
  doc.text("Pathologiste", 20, y);

  if (signature) {
    doc.addImage(signature, "PNG", 20, y + 5, 60, 25);
  }

  doc.setFont("helvetica", "normal");
  doc.text("Dr. Itimad SAHIH", 20, y + 35);
  doc.text("Version: 1.0", 20, y + 45);

  // ===== SAVE =====
  doc.save("CR_Anapath_CR04.pdf");
};

  // 👁️ VIEW DETAILS
  const handleViewDetails = (caseData) => {
    setSelectedCaseDetails(caseData);
    setShowDetailsModal(true);
  };

  // 👁️ VIEW WSI
  const handleViewWSI = (caseData) => {
    setSelectedCaseForWSI(caseData);
    setShowWSIModal(true);
  };

  // 🖨️ PRINT TICKET ONLY
  const printTicket = () => {
    if (!generatedTicket) return;

    const printWindow = window.open('', '_blank');
    const ticketHTML = `
      <!DOCTYPE html>
      <html>
        <head>
          <title>Ticket - ${generatedTicket.id}</title>
          <style>
            body {
              font-family: Arial, sans-serif;
              margin: 20px;
              background: white;
            }
            .ticket-container {
              max-width: 600px;
              margin: 0 auto;
              border: 2px solid #333;
              padding: 20px;
              background: white;
            }
            .ticket-header {
              text-align: center;
              border-bottom: 2px solid #333;
              padding-bottom: 10px;
              margin-bottom: 20px;
            }
            .ticket-content {
              display: grid;
              grid-template-columns: 1fr 1.5fr;
              gap: 20px;
              align-items: center;
            }
            .barcode {
              text-align: center;
            }
            .barcode img {
              max-width: 100%;
              border: 1px solid #ccc;
              padding: 10px;
              background: white;
            }
            .ticket-info {
              color: #333;
            }
            .info-item {
              margin-bottom: 15px;
            }
            .info-label {
              font-size: 12px;
              text-transform: uppercase;
              color: #666;
              font-weight: bold;
            }
            .info-value {
              font-size: 16px;
              font-weight: bold;
            }
            @media print {
              body { margin: 0; }
              .ticket-container { border: none; }
            }
          </style>
        </head>
        <body>
          <div class="ticket-container">
            <div class="ticket-header">
              <h1>Ticket de cas</h1>
            </div>
            <div class="ticket-content">
              <div class="barcode">
                <img src="${generatedTicket.barcodeDataUrl}" alt="Code barre" />
              </div>
              <div class="ticket-info">
                <div class="info-item">
                  <div class="info-label">Identifiant</div>
                  <div class="info-value">${generatedTicket.id}</div>
                </div>
                <div class="info-item">
                  <div class="info-label">Patient</div>
                  <div class="info-value">${generatedTicket.patientId}</div>
                </div>
                <div class="info-item">
                  <div class="info-label">Date</div>
                  <div class="info-value">${generatedTicket.date}</div>
                </div>
                <div class="info-item">
                  <div class="info-label">Type</div>
                  <div class="info-value">${generatedTicket.type}</div>
                </div>
              </div>
            </div>
          </div>
          <script>
            window.onload = function() {
              window.print();
              setTimeout(function() {
                window.close();
              }, 1000);
            };
          </script>
        </body>
      </html>
    `;

    printWindow.document.write(ticketHTML);
    printWindow.document.close();
  };

  return (
    <div className="p-6 text-gray-600 bg-blue-50">

      {/* HEADER */}
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-800">
            Cas médicaux
          </h1>
          <p className="text-gray-500 mt-1">
            Gérez les cas médicaux de votre laboratoire, suivez leur progression et accédez à leurs détails.
          </p>
        </div>

        <button
          onClick={() => setShowModal(true)}
          className="flex cursor-pointer items-center gap-2 rounded-lg bg-blue-600 px-6 py-3 text-white shadow-lg transition-all duration-200 hover:bg-blue-700 hover:shadow-xl"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
          </svg>
          <span className="font-semibold">Ajouter Cas</span>
        </button>
      </div>

      {/* SEARCH */}
      <input
        type="text"
        className="mb-6 w-full rounded-lg border border-gray-300 bg-white p-3 text-gray-600 placeholder:text-gray-500 outline-none shadow-sm transition focus:border-gray-500 focus:ring-2 focus:ring-gray-300/50 md:w-1/3"
        placeholder="Rechercher par ID Patient..."
        value={search}
        onChange={(e) => {
          setSearch(e.target.value);
          setCurrentPage(1);
        }}
      />

      {/* TABLE */}
      <div className="overflow-x-auto rounded-lg border border-gray-300 bg-white p-5 text-gray-600 shadow-sm">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-300 text-gray-700/65">
              <th className="text-left py-2">ID</th>
              <th className="text-left py-2">Patient</th>
              <th className="text-left py-2">Prescripteur</th>
              <th className="text-left py-2">Service</th>
              <th className="text-left py-2">Diagnostic</th>
              <th className="text-left py-2">Type</th>
              <th className="text-left py-2">État</th>
              <th className="text-left py-2">Actions</th>
            </tr>
          </thead>

          <tbody>
            {currentCases.map((c) => (
              <tr key={c.id} className="border-b border-gray-300/70 transition-colors hover:bg-gray-50">
                <td className="py-2">{c.id}</td>
                <td className="py-2">{c.patientId}</td>
                <td className="py-2">{c.medecinPrescripteur}</td>
                <td className="py-2">{c.serviceMedical}</td>
                <td className="py-2 text-xs text-gray-600/75">{c.diagnosticInitial}</td>
                <td className="py-2">{c.type}</td>
                <td className="py-2">
                  <span className={`px-2 py-1 rounded-lg text-xs font-semibold ${
                    c.status === "Terminé" ? "bg-green-100 text-green-800" :
                    c.status === "En cours" ? "bg-blue-50 text-blue-700" :
                    "bg-gray-100 text-gray-500"
                  }`}>
                    {c.status}
                  </span>
                </td>

                <td className="py-2">
                  <div className="flex flex-wrap gap-2">
                    <button
                      onClick={() => handleViewDetails(c)}
                      className="cursor-pointer rounded-lg bg-gray-100 px-3 py-1 text-xs font-semibold text-gray-700 transition-colors duration-200 hover:bg-[color:var(--brand-secondary)]/25"
                      title="Voir tous les détails"
                    >
                      Détails
                    </button>
                    <button
                      onClick={() => generatePDF(c)}
                      disabled={c.status !== "Terminé"}
                      className={`px-3 py-1 rounded-lg cursor-pointer transition-colors duration-200 text-xs font-semibold ${
                        c.status === "Terminé"
                          ? "bg-green-100 text-green-800 hover:bg-green-100/80"
                          : "bg-gray-100 text-gray-500 cursor-not-allowed"
                      }`}
                      title="Générer le rapport PDF"
                    >
                      Rapport
                    </button>
                    <button
                      onClick={() => handleViewWSI(c)}
                      className="cursor-pointer rounded-lg bg-gray-100 px-3 py-1 text-xs font-semibold text-gray-800 transition-colors duration-200 hover:bg-[color:var(--brand-primary)]/25"
                      title="Voir l'image WSI"
                    >
                      WSI
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* PAGINATION */}
        <div className="mt-6 flex justify-center space-x-2">
          {[...Array(totalPages)].map((_, i) => (
            <button
              key={i}
              onClick={() => setCurrentPage(i + 1)}
              className={`rounded-lg px-3 py-2 text-sm font-semibold transition-all duration-200 cursor-pointer ${
                currentPage === i + 1 
                  ? "bg-blue-600 text-white shadow-md" 
                  : "bg-gray-100 text-gray-600 hover:bg-gray-200 hover:text-gray-700"
              }`}
            >
              {i + 1}
            </button>
          ))}
        </div>
      </div>

      {generatedTicket && (
        <div className="mt-6 break-inside-avoid rounded-lg border border-gray-300 bg-white p-6 shadow-sm">
          <div className="flex flex-col md:flex-row md:justify-between md:items-center">
            <div>
              <h2 className="text-xl font-bold text-gray-700">Ticket de cas</h2>
            </div>
            <div className="mt-4 md:mt-0 flex gap-3">
              <button
                onClick={() => {
                  const doc = new jsPDF({ unit: "px", format: "a4" });
                  doc.setFontSize(18);
                  doc.text("Ticket de cas", 40, 40);
                  doc.setFontSize(14);
                  doc.text(`ID: ${generatedTicket.id}`, 40, 80);
                  doc.text(`Patient ID: ${generatedTicket.patientId}`, 40, 105);
                  doc.text(`Date: ${generatedTicket.date}`, 40, 130);
                  doc.text(`Type: ${generatedTicket.type}`, 40, 155);
                  doc.addImage(generatedTicket.barcodeDataUrl, "PNG", 40, 180, 420, 120);
                  doc.save(`ticket_${generatedTicket.id}.pdf`);
                }}
                className="rounded-lg bg-green-600 text-white px-4 py-2 font-semibold hover:bg-blue-500/90 transition-colors duration-200 cursor-pointer"
              >
                Télécharger PDF
              </button>
              <button
                onClick={printTicket}
                className="rounded-lg bg-blue-600 px-4 py-2 text-white font-semibold hover:bg-blue-700 transition-all duration-200 cursor-pointer"
              >
                Imprimer
              </button>
            </div>
          </div>

          <div className="mt-6 grid gap-4 md:grid-cols-[1fr_1.5fr] items-center">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={generatedTicket?.barcodeDataUrl || "/placeholder-barcode.png"}
              alt="Code barre"
              className="mx-auto w-full max-w-md rounded-lg border-2 border-gray-300 bg-white p-4 shadow-sm"
            />
            <div className="space-y-4 text-gray-600">
              <div>
                <div className="text-xs font-bold uppercase text-gray-800/80">Identifiant</div>
                <div className="text-lg font-semibold">{generatedTicket.id}</div>
              </div>
              <div>
                <div className="text-xs font-bold uppercase text-gray-800/80">Patient ID</div>
                <div className="text-lg font-medium">{generatedTicket.patientId}</div>
              </div>
              <div>
                <div className="text-xs font-bold uppercase text-gray-800/80">Date</div>
                <div className="text-lg font-medium">{generatedTicket.date}</div>
              </div>
              <div>
                <div className="text-xs font-bold uppercase text-gray-800/80">Type</div>
                <div className="text-lg font-medium">{generatedTicket.type}</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SIGNATURE PAD */}
      <div className="mt-8 rounded-lg border border-gray-300 bg-white p-6 shadow-sm">
        <h2 className="mb-4 text-lg font-bold text-gray-700">Signature</h2>

        <SignatureCanvas
          ref={sigRef}
          penColor="#1e40af"
          canvasProps={{ className: "border-2 border-gray-300 w-full rounded-lg bg-white", width: 800, height: 200 }}
        />

        <div className="mt-4 flex space-x-2">
          <button 
            onClick={clearSignature} 
            className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-semibold text-gray-600 hover:bg-gray-100 transition-colors duration-200 cursor-pointer"
          >
            Effacer
          </button>
          <button 
            onClick={saveSignature} 
            className="rounded-lg bg-blue-600 text-white px-4 py-2 text-sm font-semibold hover:bg-blue-700 transition-all duration-200 cursor-pointer"
          >
            Sauvegarder
          </button>
        </div>

        {/* SUCCESS MESSAGE */}
        {successMessage && (
          <div className="mt-4 flex items-center gap-2 rounded-lg border border-green-200 bg-green-100 p-3 text-green-800">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
            Signature sauvegardée avec succès !
          </div>
        )}
      </div>

      {/* MODAL */}
      {showModal && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/40 text-gray-600">
          <div className="w-full max-w-4xl rounded-lg border border-gray-300 bg-white p-6 shadow-xl">
            <h2 className="mb-4 text-xl font-bold text-gray-700">Ajouter Cas</h2>

            <div className="grid grid-cols-2 gap-4">
              {/* Left Column */}
              <div className="space-y-2">
                <input
                  placeholder="ID de patient *"
                  className="w-full rounded-lg border border-gray-300 p-2 text-gray-600 outline-none transition focus:border-gray-500"
                  value={newCase.patientId}
                  onChange={(e) => setNewCase({ ...newCase, patientId: e.target.value })}
                />

                <select
                  className="w-full rounded-lg border border-gray-300 p-2 text-gray-600 outline-none transition focus:border-gray-500"
                  value={newCase.medecinPrescripteur}
                  onChange={(e) => setNewCase({ ...newCase, medecinPrescripteur: e.target.value })}
                >
                  <option value="">Médecin prescripteur *</option>
                  {medecins.map((medecin) => (
                    <option key={medecin} value={medecin}>
                      {medecin}
                    </option>
                  ))}
                </select>

                <input
                  placeholder="Service médical *"
                  className="w-full rounded-lg border border-gray-300 p-2 text-gray-600 outline-none transition focus:border-gray-500"
                  value={newCase.serviceMedical}
                  onChange={(e) => setNewCase({ ...newCase, serviceMedical: e.target.value })}
                />

                <input
                  placeholder="Antécédents"
                  className="w-full rounded-lg border border-gray-300 p-2 text-gray-600 outline-none transition focus:border-gray-500"
                  value={newCase.antecedents}
                  onChange={(e) => setNewCase({ ...newCase, antecedents: e.target.value })}
                />

                <input
                  placeholder="Diagnostic initial *"
                  className="w-full rounded-lg border border-gray-300 p-2 text-gray-600 outline-none transition focus:border-gray-500"
                  value={newCase.diagnosticInitial}
                  onChange={(e) => setNewCase({ ...newCase, diagnosticInitial: e.target.value })}
                />

                <select
                  className="w-full rounded-lg border border-gray-300 p-2 text-gray-600 outline-none transition focus:border-gray-500"
                  value={newCase.originAnatomique}
                  onChange={(e) => setNewCase({ ...newCase, originAnatomique: e.target.value })}
                >
                  <option value="">Origine anatomique</option>
                  <option value="Poumon">Poumon</option>
                  <option value="Foie">Foie</option>
                  <option value="Rein">Rein</option>
                  <option value="Cerveau">Cerveau</option>
                  <option value="Peau">Peau</option>
                  <option value="Estomac">Estomac</option>
                  <option value="Col de l'utérus">Col de l utérus</option>
                  <option value="Urines">Urines</option>
                </select>

                <input
                  type="datetime-local"
                  placeholder="Date et Heure de Prélèvement"
                  className="w-full rounded-lg border border-gray-300 p-2 text-gray-600 outline-none transition focus:border-gray-500"
                  value={newCase.dateHeurePrélèvement}
                  onChange={(e) => setNewCase({ ...newCase, dateHeurePrélèvement: e.target.value })}
                />

                <input
                  type="date"
                  placeholder="Date de Réception"
                  className="w-full rounded-lg border border-gray-300 p-2 text-gray-600 outline-none transition focus:border-gray-500"
                  value={newCase.dateReception}
                  onChange={(e) => setNewCase({ ...newCase, dateReception: e.target.value })}
                />
              </div>

              {/* Right Column */}
              <div className="space-y-2">
                <select
                  className="w-full rounded-lg border border-gray-300 p-2 text-gray-600 outline-none transition focus:border-gray-500"
                  value={newCase.fixateur}
                  onChange={(e) => setNewCase({ ...newCase, fixateur: e.target.value })}
                >
                  <option value="">Fixateur</option>
                  <option value="Formol">Formol</option>
                  <option value="Bouin">Bouin</option>
                  <option value="Glutaraldéhyde">Glutaraldéhyde</option>
                </select>

                <input
                  type="text"
                  placeholder="Volume/Taille"
                  className="w-full rounded-lg border border-gray-300 p-2 text-gray-600 outline-none transition focus:border-gray-500"
                  value={newCase.volumeTaille}
                  onChange={(e) => setNewCase({ ...newCase, volumeTaille: e.target.value })}
                />

                <input
                  type="number"
                  placeholder="Nombre de contenants"
                  className="w-full rounded-lg border border-gray-300 p-2 text-gray-600 outline-none transition focus:border-gray-500"
                  value={newCase.nbreContenants}
                  onChange={(e) => setNewCase({ ...newCase, nbreContenants: e.target.value })}
                />

                <select
                  className="w-full rounded-lg border border-gray-300 p-2 text-gray-600 outline-none transition focus:border-gray-500"
                  value={newCase.etatReception}
                  onChange={(e) => setNewCase({ ...newCase, etatReception: e.target.value })}
                >
                  <option value="">État de réception</option>
                  <option value="Conforme">Conforme</option>
                  <option value="Contenant Cassé">Contenant Cassé</option>
                  <option value="Non Identifié">Non Identifié</option>
                </select>

                <input
                  type="text"
                  placeholder="Localisation stockage actuelle"
                  className="w-full rounded-lg border border-gray-300 p-2 text-gray-600 outline-none transition focus:border-gray-500"
                  value={newCase.localisationStockageActuelle}
                  onChange={(e) => setNewCase({ ...newCase, localisationStockageActuelle: e.target.value })}
                />

                <textarea
                  placeholder="Note"
                  className="w-full rounded-lg border border-gray-300 p-2 text-gray-600 outline-none transition focus:border-gray-500"
                  value={newCase.note}
                  onChange={(e) => setNewCase({ ...newCase, note: e.target.value })}
                />

                <select
                  className="w-full rounded-lg border border-gray-300 p-2 text-gray-600 outline-none transition focus:border-gray-500"
                  value={newCase.type}
                  onChange={(e) => setNewCase({ ...newCase, type: e.target.value })}
                >
                  <option value="">Type d examen *</option>
                  {typesExamen.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-3">
              <button 
                onClick={() => setShowModal(false)} 
                className="cursor-pointer rounded-lg border border-gray-300 px-4 py-2 text-sm font-semibold text-gray-600 transition-colors duration-200 hover:bg-gray-100"
              >
                Annuler
              </button>

              <button 
                onClick={handleAddCase} 
                className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 font-semibold text-white shadow-sm transition hover:bg-blue-700 cursor-pointer"
        >
          <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
                Ajouter
              </button>
            </div>
          </div>
        </div>
      )}

      {/* WSI MODAL */}
      {showWSIModal && selectedCaseForWSI && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[rgba(30,58,138,0.45)]">
          <div className="max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-lg border border-gray-300 bg-white p-6 shadow-lg">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold text-gray-700">
                WSI - Patient {selectedCaseForWSI.patientId}
              </h2>
              <button
                onClick={() => setShowWSIModal(false)}
                className="text-2xl text-gray-700/50 hover:text-gray-700"
              >
                ×
              </button>
            </div>

            <div className="mb-4">
              <p className="text-gray-600/75">
                Case ID: {selectedCaseForWSI.id} | Type: {selectedCaseForWSI.type} | Date: {selectedCaseForWSI.date}
              </p>
              <p className="text-gray-600/75">
                Médecin: {selectedCaseForWSI.medecinPrescripteur} | Service: {selectedCaseForWSI.serviceMedical}
              </p>
            </div>

            {/* WSI Image Display */}
            <div className="rounded-lg border-2 border-gray-300 bg-gray-50 p-4">
              <div className="text-center">
                <Image
                  src="/wsi-sample.jpeg" // Placeholder image - replace with actual WSI image path
                  alt={`WSI for case ${selectedCaseForWSI.id}`}
                  width={800}
                  height={600}
                  className="max-w-full max-h-96 mx-auto rounded-lg shadow-lg"
                  onError={(e) => {
                    e.target.src = "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAwIiBoZWlnaHQ9IjMwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjZGRkIi8+PHRleHQgeD0iNTAlIiB5PSI1MCUiIGZvbnQtc2l6ZT0iMTgiIGZpbGw9IiM5OTkiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGR5PSIuM2VtIj5XU0kgSW1hZ2UgTm90IEF2YWlsYWJsZTwvdGV4dD48L3N2Zz4=";
                  }}
                />
                <p className="mt-2 text-sm text-gray-600/70">
                  Whole Slide Image (WSI) - Case {selectedCaseForWSI.id}
                </p>
              </div>
            </div>

            <div className="flex justify-end mt-4">
              <button
                onClick={() => setShowWSIModal(false)}
                className="rounded-lg bg-gray-100 px-4 py-2 text-gray-600 hover:bg-[color:var(--brand-primary)]/15"
              >
                Fermer
              </button>
            </div>
          </div>
        </div>
      )}

      {/* DETAILS MODAL */}
      {showDetailsModal && selectedCaseDetails && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[rgba(30,58,138,0.45)]">
          <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-lg border border-gray-300 bg-white p-6 shadow-lg">
            <div className="mb-6 flex items-center justify-between border-b border-gray-300 pb-4">
              <h2 className="text-2xl font-bold text-gray-700">
                Détails du Cas {selectedCaseDetails.id}
              </h2>
              <button
                onClick={() => setShowDetailsModal(false)}
                className="text-xl font-light text-gray-700/50 hover:text-gray-700"
              >
                ×
              </button>
            </div>

            {/* DETAILS CONTENT */}
            <div className="space-y-6">
              {/* Section 1: Informations Générales */}
              <div>
                <h3 className="mb-3 border-b-2 border-[color:var(--brand-primary)] pb-2 text-lg font-bold text-gray-800">
                  Informations Générales
                </h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-xs font-bold uppercase text-gray-800/70">ID Cas</p>
                    <p className="mt-1 text-gray-600">{selectedCaseDetails.id}</p>
                  </div>
                  <div>
                    <p className="text-xs font-bold uppercase text-gray-800/70">ID Patient</p>
                    <p className="mt-1 text-gray-600">{selectedCaseDetails.patientId}</p>
                  </div>
                  <div>
                    <p className="text-xs font-bold uppercase text-gray-800/70">Statut</p>
                    <span className={`mt-1 inline-block rounded-lg px-3 py-1 text-sm font-semibold ${
                      selectedCaseDetails.status === "Terminé" ? "bg-green-100 text-green-800" :
                      selectedCaseDetails.status === "En cours" ? "bg-blue-50 text-blue-700" :
                      "bg-gray-100 text-gray-500"
                    }`}>
                      {selectedCaseDetails.status}
                    </span>
                  </div>
                  <div>
                    <p className="text-xs font-bold uppercase text-gray-800/70">Date</p>
                    <p className="mt-1 text-gray-600">{selectedCaseDetails.date}</p>
                  </div>
                </div>
              </div>

              {/* Section 2: Informations Médicales */}
              <div>
                <h3 className="mb-3 border-b-2 border-[color:var(--brand-primary)] pb-2 text-lg font-bold text-gray-800">
                  Informations Médicales
                </h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-xs font-bold uppercase text-gray-800/70">Médecin Prescripteur</p>
                    <p className="mt-1 text-gray-600">{selectedCaseDetails.medecinPrescripteur}</p>
                  </div>
                  <div>
                    <p className="text-xs font-bold uppercase text-gray-800/70">Service</p>
                    <p className="mt-1 text-gray-600">{selectedCaseDetails.serviceMedical}</p>
                  </div>
                  <div className="col-span-2">
                    <p className="text-xs font-bold uppercase text-gray-800/70">Diagnostic Initial</p>
                    <p className="mt-1 text-gray-600">{selectedCaseDetails.diagnosticInitial}</p>
                  </div>
                  <div className="col-span-2">
                    <p className="text-xs font-bold uppercase text-gray-800/70">Antécédents</p>
                    <p className="mt-1 text-gray-600">{selectedCaseDetails.antecedents || "-"}</p>
                  </div>
                </div>
              </div>

              {/* Section 3: Informations d'Examen */}
              <div>
                <h3 className="mb-3 border-b-2 border-[color:var(--brand-primary)] pb-2 text-lg font-bold text-gray-800">
                  Informations d`&apos;`Examen
                </h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-xs font-bold uppercase text-gray-800/70">Type d`&apos;`Examen</p>
                    <p className="mt-1 text-gray-600">{selectedCaseDetails.type}</p>
                  </div>
                  <div>
                    <p className="text-xs font-bold uppercase text-gray-800/70">Origine Anatomique</p>
                    <p className="mt-1 text-gray-600">{selectedCaseDetails.originAnatomique || "-"}</p>
                  </div>
                  <div>
                    <p className="text-xs font-bold uppercase text-gray-800/70">Date Prélèvement</p>
                    <p className="mt-1 text-gray-600">{selectedCaseDetails.dateHeurePrélèvement || "-"}</p>
                  </div>
                  <div>
                    <p className="text-xs font-bold uppercase text-gray-800/70">Date Réception</p>
                    <p className="mt-1 text-gray-600">{selectedCaseDetails.dateReception}</p>
                  </div>
                </div>
              </div>

              {/* Section 4: Informations de Stockage */}
              <div>
                <h3 className="mb-3 border-b-2 border-[color:var(--brand-primary)] pb-2 text-lg font-bold text-gray-800">
                  Informations de Stockage
                </h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-xs font-bold uppercase text-gray-800/70">Fixateur</p>
                    <p className="mt-1 text-gray-600">{selectedCaseDetails.fixateur || "-"}</p>
                  </div>
                  <div>
                    <p className="text-xs font-bold uppercase text-gray-800/70">Volume/Taille</p>
                    <p className="mt-1 text-gray-600">{selectedCaseDetails.volumeTaille || "-"}</p>
                  </div>
                  <div>
                    <p className="text-xs font-bold uppercase text-gray-800/70">Nombre de Contenants</p>
                    <p className="mt-1 text-gray-600">{selectedCaseDetails.nbreContenants || "-"}</p>
                  </div>
                  <div>
                    <p className="text-xs font-bold uppercase text-gray-800/70">État Réception</p>
                    <p className="mt-1 text-gray-600">{selectedCaseDetails.etatReception || "-"}</p>
                  </div>
                  <div className="col-span-2">
                    <p className="text-xs font-bold uppercase text-gray-800/70">Localisation Stockage</p>
                    <p className="mt-1 text-gray-600">{selectedCaseDetails.localisationStockageActuelle || "-"}</p>
                  </div>
                </div>
              </div>

              {/* Section 5: Notes */}
              {selectedCaseDetails.note && (
                <div>
                  <h3 className="mb-3 border-b-2 border-[color:var(--brand-primary)] pb-2 text-lg font-bold text-gray-800">
                    Notes
                  </h3>
                  <p className="rounded-lg border-l-4 border-[color:var(--brand-primary)] bg-[color:var(--brand-primary)]/5 p-3 text-gray-600">
                    {selectedCaseDetails.note}
                  </p>
                </div>
              )}
            </div>

            {/* ACTION BUTTONS */}
            <div className="mt-6 flex justify-end gap-3 border-t border-gray-300 pt-4">
              <button
                onClick={() => setShowDetailsModal(false)}
                className="rounded-lg border border-gray-300 px-4 py-2 text-gray-600 font-semibold hover:bg-gray-100 transition-colors duration-200 cursor-pointer"
              >
                Fermer
              </button>
              <button
                onClick={() => handleViewWSI(selectedCaseDetails)}
                className="rounded-lg bg-blue-600 text-white px-4 py-2 font-semibold hover:bg-blue-700 transition-all duration-200 cursor-pointer"
              >
                Voir WSI
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
