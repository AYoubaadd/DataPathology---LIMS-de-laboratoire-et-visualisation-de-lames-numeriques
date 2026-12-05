"use client";

import { useMemo, useState } from "react";

const INITIAL_REQUESTS = [
  {
    id: "DEM2024-0001",
    dateReception: "2026-04-20T10:30",
    datePrelevement: "2026-04-19T14:00",
    source: "Hopital Central (ID P001)",
    medecinPrescripteur: "Dr. Nadia Jalal",
    patientId: "PNT2024-0015",
    nomPatient: "Moujoud",
    prenomPatient: "Ali",
    dateNaissance: "1975-11-22",
    sexe: "Homme",
    typeExamen: "Biopsie gastrique",
    origineAnatomique: "Estomac",
    nombreContenants: "2",
    etatReception: "Conforme",
    diagnosticProbable: "Ulcere gastrique",
    informationsCliniques: "Douleur abdominale chronique avec antecedents de tabagisme.",
    statut: "En cours",
    recuPrelevement: "Recapitulatif du dossier patient a emettre en 2 exemplaires.",
    dateRapport: "2026-04-27",
    urgence: "Urgent",
  },
  {
    id: "DEM2024-0002",
    dateReception: "2026-04-18T09:10",
    datePrelevement: "2026-04-17T16:40",
    source: "Clinique Al Amal",
    medecinPrescripteur: "Dr. Imane Saidi",
    patientId: "PNT2024-0048",
    nomPatient: "Bennani",
    prenomPatient: "Salma",
    dateNaissance: "1984-05-08",
    sexe: "Femme",
    typeExamen: "Cytologie urinaire",
    origineAnatomique: "Urines",
    nombreContenants: "1",
    etatReception: "Conforme",
    diagnosticProbable: "Hematurie",
    informationsCliniques: "Episodes repetes d'hematurie avec douleur lombaire.",
    statut: "Complete",
    recuPrelevement: "Recu remis au patient et archive cote laboratoire.",
    dateRapport: "2026-04-24",
    urgence: "Standard",
  },
  {
    id: "RQF005",
    dateReception: "2026-04-21T08:15",
    datePrelevement: "2026-04-21T07:30",
    source: "Centre Medical Atlas",
    medecinPrescripteur: "Dr. Karim Berrada",
    patientId: "CNI ABCD1234",
    nomPatient: "Alaoui",
    prenomPatient: "Meriem",
    dateNaissance: "1992-09-14",
    sexe: "Femme",
    typeExamen: "Biopsie pulmonaire",
    origineAnatomique: "Poumon",
    nombreContenants: "3",
    etatReception: "Non identifie",
    diagnosticProbable: "Suspicion de lesion pulmonaire",
    informationsCliniques: "Dyspnee, antecedents familiaux de cancer bronchique.",
    statut: "Annulee",
    recuPrelevement: "Dossier suspendu en attente de re-identification du contenant.",
    dateRapport: "2026-04-29",
    urgence: "Tres urgent",
  },
];

const EMPTY_FORM = {
  id: "",
  dateReception: "",
  datePrelevement: "",
  source: "",
  medecinPrescripteur: "",
  patientId: "",
  nomPatient: "",
  prenomPatient: "",
  dateNaissance: "",
  sexe: "Homme",
  typeExamen: "",
  origineAnatomique: "",
  nombreContenants: "",
  etatReception: "Conforme",
  diagnosticProbable: "",
  informationsCliniques: "",
  statut: "En cours",
  recuPrelevement: "",
  dateRapport: "",
  urgence: "Standard",
};

const SEX_OPTIONS = ["Homme", "Femme"];
const RECEPTION_OPTIONS = ["Conforme", "Contenant casse", "Non identifie"];
const STATUS_OPTIONS = ["En cours", "Complete", "Annulee"];
const URGENCY_OPTIONS = ["Standard", "Urgent", "Tres urgent"];

function formatDate(value, includeTime = false) {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  if (includeTime) {
    return date.toLocaleString("fr-FR");
  }
  return date.toLocaleDateString("fr-FR");
}

export default function DemandesPage() {
  const [requests, setRequests] = useState(INITIAL_REQUESTS);
  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [showFormModal, setShowFormModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [editingRequestId, setEditingRequestId] = useState(null);
  const [formData, setFormData] = useState({
    ...EMPTY_FORM,
    dateReception: new Date().toISOString().slice(0, 16),
    dateRapport: new Date().toISOString().split("T")[0],
  });

  const requestsPerPage = 5;

  const filteredRequests = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return requests;

    return requests.filter((request) =>
      [
        request.id,
        request.source,
        request.medecinPrescripteur,
        request.patientId,
        request.nomPatient,
        request.prenomPatient,
        request.typeExamen,
        request.origineAnatomique,
        request.etatReception,
        request.statut,
        request.urgence,
        request.diagnosticProbable,
      ]
        .join(" ")
        .toLowerCase()
        .includes(term)
    );
  }, [requests, search]);

  const totalPages = Math.max(1, Math.ceil(filteredRequests.length / requestsPerPage));
  const paginatedRequests = filteredRequests.slice(
    (currentPage - 1) * requestsPerPage,
    currentPage * requestsPerPage
  );

  const resetForm = () => {
    setFormData({
      ...EMPTY_FORM,
      dateReception: new Date().toISOString().slice(0, 16),
      dateRapport: new Date().toISOString().split("T")[0],
    });
    setEditingRequestId(null);
  };



  const openEditModal = (request) => {
    setFormData(request);
    setEditingRequestId(request.id);
    setShowFormModal(true);
  };



  const closeModals = () => {
    setShowFormModal(false);
    setShowDeleteModal(false);
    setSelectedRequest(null);
    resetForm();
  };

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = () => {
    if (
      !formData.source ||
      !formData.medecinPrescripteur ||
      !formData.patientId ||
      !formData.nomPatient ||
      !formData.prenomPatient ||
      !formData.dateReception ||
      !formData.typeExamen ||
      !formData.origineAnatomique
    ) {
      alert("Veuillez remplir tous les champs obligatoires.");
      return;
    }

    if (editingRequestId) {
      setRequests((prev) =>
        prev.map((request) =>
          request.id === editingRequestId ? { ...formData, id: editingRequestId } : request
        )
      );
    } else {
      const newRequest = {
        ...formData,
        id: `DEM-${String(requests.length + 1).padStart(4, "0")}`,
      };
      setRequests((prev) => [newRequest, ...prev]);
    }

    closeModals();
    setCurrentPage(1);
  };

  const handleDelete = () => {
    if (!selectedRequest) return;
    setRequests((prev) => prev.filter((request) => request.id !== selectedRequest.id));
    setShowDeleteModal(false);
    setSelectedRequest(null);
    setCurrentPage(1);
  };

  return (
    <div className="p-6 text-gray-600 bg-blue-50">
      <div className="mb-6 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-950">Demandes</h1>
          <p className="mt-1 text-sm text-gray-500">
            Gérez les demandes d&apos;examen de votre laboratoire, suivez leur statut et accédez à leurs détails.
          </p>
          
        </div>

        
      </div>

      <div className="mb-4 grid gap-3 md:grid-cols-[1fr_auto]">
        <input
          type="text"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setCurrentPage(1);
          }}
          placeholder="Rechercher par ID, patient, source, medecin, examen..."
          className="w-full rounded-lg border border-gray-300 bg-white p-3 text-sm text-gray-600 shadow-sm outline-none transition focus:border-[color:var(--brand-primary)] focus:ring-2 focus:ring-[color:var(--brand-primary)]/20"
        />

        <div className="rounded-lg border border-gray-300 bg-white px-4 py-3 text-sm text-gray-500 shadow-sm">
          Total: <span className="font-bold text-gray-800">{filteredRequests.length}</span>
        </div>
      </div>

      <div className="overflow-x-auto rounded-lg border border-gray-300 bg-white p-4 shadow-sm">
        <table className="min-w-full text-sm">
          <thead>
            <tr className="border-b border-[color:var(--border)] text-left text-gray-800 font-bold">
              <th className="py-3">ID Demande</th>
              <th className="py-3">Reception</th>
              <th className="py-3">Prelevement</th>
              <th className="py-3">Source</th>
              <th className="py-3">Medecin Prescripteur</th>
              <th className="py-3">ID Patient</th>
              <th className="py-3">Type d&apos;Examen</th>
              <th className="py-3">Statut</th>
              <th className="py-3">Urgence</th>
              <th className="py-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {paginatedRequests.length > 0 ? (
              paginatedRequests.map((request) => (
                <tr
                  key={request.id}
                  className="border-b border-[color:var(--border)]/70 transition-colors hover:bg-gray-50"
                >
                  <td className="py-3 font-semibold text-gray-800">{request.id}</td>
                  <td className="py-3 text-gray-600">{formatDate(request.dateReception, true)}</td>
                  <td className="py-3 text-gray-600">{formatDate(request.datePrelevement, true)}</td>
                  <td className="py-3 text-gray-600">{request.source}</td>
                  <td className="py-3 text-gray-600">{request.medecinPrescripteur}</td>
                  <td className="py-3 text-gray-600">{request.patientId}</td>
                  <td className="py-3 text-gray-600">{request.typeExamen}</td>
                  <td className="py-3">
                    <span
                      className={`inline-flex rounded-full px-3 py-1 text-sm font-semibold ${
                        request.statut === "Complete"
                          ? "bg-[color:var(--success-soft)] text-[color:var(--success-ink)]"
                          : request.statut === "Annulee"
                            ? "bg-[color:var(--danger-soft)] text-[color:var(--danger-ink)]"
                            : "bg-gray-100 text-gray-700"
                      }`}
                    >
                      {request.statut}
                    </span>
                  </td>
                  <td className="py-3">
                    <span
                      className={`inline-flex rounded-full px-3 py-1 text-sm font-semibold ${
                        request.urgence === "Tres urgent"
                          ? "bg-[color:var(--danger-soft)] text-[color:var(--danger-ink)]"
                          : request.urgence === "Urgent"
                            ? "bg-[color:var(--warning-soft)] text-[color:var(--warning-ink)]"
                            : "bg-gray-100 text-[color:var(--brand-ink-light)]"
                      }`}
                    >
                      {request.urgence}
                    </span>
                  </td>
                  <td className="py-3">
                    <div className="flex flex-wrap gap-2">
                      <button
                        onClick={() => setSelectedRequest(request)}
                        className="rounded-lg bg-gray-50 px-4 py-1 text-xs font-medium text-gray-700 transition hover:bg-gray-100"
                      >
                        Voir
                      </button>
                      <button
                        onClick={() => openEditModal(request)}
                        className="rounded-lg bg-gray-200 px-4 py-1 text-xs font-medium text-gray-800 transition hover:bg-gray-300"
                      >
                        Modifier
                      </button>
                      
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={14} className="py-8 text-center text-sm text-gray-500">
                  Aucune demande trouvee.
                </td>
              </tr>
            )}
          </tbody>
        </table>

        <div className="mt-5 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <p className="text-sm text-[color:var(--brand-ink-light)]">
            Page <span className="font-semibold text-gray-700">{currentPage}</span> sur{" "}
            <span className="font-semibold text-gray-700">{totalPages}</span>
          </p>

          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
              disabled={currentPage === 1}
              className="rounded-lg bg-gray-100 px-4 py-1 text-xs font-medium text-gray-600 transition hover:bg-gray-200 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Precedent
            </button>

            {Array.from({ length: totalPages }, (_, index) => index + 1).map((page) => (
              <button
                key={page}
                onClick={() => setCurrentPage(page)}
                className={`rounded-lg px-4 py-1 text-xs font-medium transition ${
                  currentPage === page
                    ? "bg-blue-600 text-white"
                    : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                }`}
              >
                {page}
              </button>
            ))}

            <button
              onClick={() => setCurrentPage((prev) => Math.min(totalPages, prev + 1))}
              disabled={currentPage === totalPages}
              className="rounded-lg bg-gray-100 px-4 py-1 text-xs font-medium text-gray-600 transition hover:bg-gray-200 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Suivant
            </button>
          </div>
        </div>
      </div>

      {selectedRequest && !showDeleteModal && !showFormModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-3">
          <div className="max-h-[90vh] w-full max-w-5xl overflow-y-auto rounded-lg border border-gray-300 bg-white p-6 shadow-lg">
            <div className="mb-6 flex items-center justify-between border-b border-[color:var(--border)] pb-4">
              <h2 className="text-xl font-bold text-gray-800">
                Details de la demande {selectedRequest.id}
              </h2>
              <button
                onClick={() => setSelectedRequest(null)}
                className="text-xl font-light text-gray-700/50 hover:text-gray-700"
              >
                ×
              </button>
            </div>

            <div className="grid gap-3 md:grid-cols-2">
              {[
                ["ID Demande", selectedRequest.id],
                ["Date et Heure de Reception", formatDate(selectedRequest.dateReception, true)],
                ["Date et Heure de Prelevement", formatDate(selectedRequest.datePrelevement, true)],
                ["Source de la Demande", selectedRequest.source],
                ["Medecin Prescripteur", selectedRequest.medecinPrescripteur],
                ["ID Patient", selectedRequest.patientId],
                ["Nom du Patient", selectedRequest.nomPatient],
                ["Prenom du Patient", selectedRequest.prenomPatient],
                ["Date de Naissance Patient", formatDate(selectedRequest.dateNaissance)],
                ["Sexe Patient", selectedRequest.sexe],
                ["Type d'Examen Demande", selectedRequest.typeExamen],
                ["Origine Anatomique", selectedRequest.origineAnatomique],
                ["Nombre de Contenants", selectedRequest.nombreContenants],
                ["Etat a Reception", selectedRequest.etatReception],
                ["Diagnostic Clinique Probable", selectedRequest.diagnosticProbable],
                ["Informations Cliniques Pertinentes", selectedRequest.informationsCliniques],
                ["Statut de la Demande", selectedRequest.statut],
                ["Recu de prelevement", selectedRequest.recuPrelevement],
                ["Date Prevue du Rapport", formatDate(selectedRequest.dateRapport)],
                ["Urgence", selectedRequest.urgence],
              ].map(([label, value]) => (
                <div
                  key={label}
                  className={`rounded-lg border border-gray-300 bg-gray-50 p-4 ${
                    [
                      "Diagnostic Clinique Probable",
                      "Informations Cliniques Pertinentes",
                      "Recu de prelevement",
                    ].includes(label)
                      ? "md:col-span-2"
                      : ""
                  }`}
                >
                  <p className="text-sm font-bold uppercase tracking-wide text-gray-800">
                    {label}
                  </p>
                  <p className="mt-3 text-sm font-medium text-gray-600">{value || "-"}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {showFormModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-3">
          <div className="max-h-[92vh] w-full max-w-6xl overflow-y-auto rounded-lg border border-gray-300 bg-white p-6 shadow-xl">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-gray-800">
                  {editingRequestId ? "Modifier la demande" : "Ajouter une demande"}
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                  Renseignez les informations de la demande.
                </p>
              </div>
              <button
                onClick={closeModals}
                className="text-xl font-light text-gray-700/50 hover:text-gray-700"
              >
                ×
              </button>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
              {[
                ["Date et Heure de Reception", "dateReception", "datetime-local"],
                ["Date et Heure de Prelevement", "datePrelevement", "datetime-local"],
                ["Source de la Demande", "source", "text"],
                ["Medecin Prescripteur", "medecinPrescripteur", "text"],
                ["ID Patient", "patientId", "text"],
                ["Nom du Patient", "nomPatient", "text"],
                ["Prenom du Patient", "prenomPatient", "text"],
                ["Date de Naissance Patient", "dateNaissance", "date"],
                ["Sexe Patient", "sexe", "selectSexe"],
                ["Type d'Examen Demande", "typeExamen", "text"],
                ["Origine Anatomique", "origineAnatomique", "text"],
                ["Nombre de Contenants", "nombreContenants", "number"],
                ["Etat a Reception", "etatReception", "selectReception"],
                ["Statut de la Demande", "statut", "selectStatus"],
                ["Date Prevue du Rapport", "dateRapport", "date"],
                ["Urgence", "urgence", "selectUrgence"],
              ].map(([label, field, type]) => (
                <div key={field}>
                  <label className="mb-3 block text-sm font-bold text-gray-800">
                    {label} <span className="text-[color:var(--danger)]" >*</span>
                  </label>

                  {type === "selectSexe" ? (
                    <select
                      value={formData[field]}
                      onChange={(e) => handleChange(field, e.target.value)}
                      className="w-full rounded-lg border border-gray-300 bg-white p-3 text-sm text-gray-600 outline-none transition focus:border-[color:var(--brand-primary)] focus:ring-2 focus:ring-[color:var(--brand-primary)]/20"
                    >
                      {SEX_OPTIONS.map((option) => (
                        <option key={option} value={option}>
                          {option}
                        </option>
                      ))}
                    </select>
                  ) : type === "selectReception" ? (
                    <select
                      value={formData[field]}
                      onChange={(e) => handleChange(field, e.target.value)}
                      className="w-full rounded-lg border border-gray-300 bg-white p-3 text-sm text-gray-600 outline-none transition focus:border-[color:var(--brand-primary)] focus:ring-2 focus:ring-[color:var(--brand-primary)]/20"
                    >
                      {RECEPTION_OPTIONS.map((option) => (
                        <option key={option} value={option}>
                          {option}
                        </option>
                      ))}
                    </select>
                  ) : type === "selectStatus" ? (
                    <select
                      value={formData[field]}
                      onChange={(e) => handleChange(field, e.target.value)}
                      className="w-full rounded-lg border border-gray-300 bg-white p-3 text-sm text-gray-600 outline-none transition focus:border-[color:var(--brand-primary)] focus:ring-2 focus:ring-[color:var(--brand-primary)]/20"
                    >
                      {STATUS_OPTIONS.map((option) => (
                        <option key={option} value={option}>
                          {option}
                        </option>
                      ))}
                    </select>
                  ) : type === "selectUrgence" ? (
                    <select
                      value={formData[field]}
                      onChange={(e) => handleChange(field, e.target.value)}
                      className="w-full rounded-lg border border-gray-300 bg-white p-3 text-sm text-gray-600 outline-none transition focus:border-[color:var(--brand-primary)] focus:ring-2 focus:ring-[color:var(--brand-primary)]/20"
                    >
                      {URGENCY_OPTIONS.map((option) => (
                        <option key={option} value={option}>
                          {option}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <input
                      type={type}
                      value={formData[field]}
                      onChange={(e) => handleChange(field, e.target.value)}
                      className="w-full rounded-lg border border-gray-300 bg-white p-3 text-sm text-gray-600 outline-none transition focus:border-[color:var(--brand-primary)] focus:ring-2 focus:ring-[color:var(--brand-primary)]/20"
                    />
                  )}
                </div>
              ))}

              <div className="md:col-span-2">
                <label className="mb-3 block text-sm font-bold text-gray-800">
                  Diagnostic Clinique Probable
                </label>
                <textarea
                  rows={3}
                  value={formData.diagnosticProbable}
                  onChange={(e) => handleChange("diagnosticProbable", e.target.value)}
                  className="w-full rounded-lg border border-gray-300 bg-white p-3 text-sm text-gray-600 outline-none transition focus:border-[color:var(--brand-primary)] focus:ring-2 focus:ring-[color:var(--brand-primary)]/20"
                />
              </div>

              <div className="md:col-span-2">
                <label className="mb-3 block text-sm font-bold text-gray-800">
                  Informations Cliniques Pertinentes
                </label>
                <textarea
                  rows={3}
                  value={formData.informationsCliniques}
                  onChange={(e) => handleChange("informationsCliniques", e.target.value)}
                  className="w-full rounded-lg border border-gray-300 bg-white p-3 text-sm text-gray-600 outline-none transition focus:border-[color:var(--brand-primary)] focus:ring-2 focus:ring-[color:var(--brand-primary)]/20"
                />
              </div>

              <div className="md:col-span-2">
                <label className="mb-3 block text-sm font-bold text-gray-800">
                  Recu de prelevement
                </label>
                <textarea
                  rows={3}
                  value={formData.recuPrelevement}
                  onChange={(e) => handleChange("recuPrelevement", e.target.value)}
                  className="w-full rounded-lg border border-gray-300 bg-white p-3 text-sm text-gray-600 outline-none transition focus:border-[color:var(--brand-primary)] focus:ring-2 focus:ring-[color:var(--brand-primary)]/20"
                />
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-3 border-t border-[color:var(--border)] pt-4">
              <button
                onClick={closeModals}
                className="rounded-lg bg-gray-100 px-6 py-1 text-xs font-medium text-gray-600 transition hover:bg-gray-200"
              >
                Annuler
              </button>
              <button
                onClick={handleSubmit}
                className="rounded-lg bg-blue-600 px-6 py-1 text-xs font-medium text-white transition hover:bg-blue-700"
              >
                {editingRequestId ? "Enregistrer les modifications" : "Ajouter la demande"}
              </button>
            </div>
          </div>
        </div>
      )}

      {showDeleteModal && selectedRequest && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-3">
          <div className="w-full max-w-md rounded-lg border border-gray-300 bg-white p-6 shadow-xl">
            <h2 className="text-2xl font-bold text-[color:var(--danger-ink)]">Supprimer la demande</h2>
            <p className="mt-3 text-sm text-gray-600">
              Voulez-vous vraiment supprimer <span className="font-semibold text-gray-800">{selectedRequest.id}</span> ?
            </p>

            <div className="mt-6 flex justify-end gap-3">
              <button
                onClick={closeModals}
                className="rounded-lg bg-gray-100 px-4 py-1 text-xs font-medium text-gray-600 transition hover:bg-gray-200"
              >
                Annuler
              </button>
              <button
                onClick={handleDelete}
                className="rounded-lg bg-[color:var(--danger-ink)] px-4 py-1 text-xs font-medium text-white transition hover:opacity-90"
              >
                Confirmer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
