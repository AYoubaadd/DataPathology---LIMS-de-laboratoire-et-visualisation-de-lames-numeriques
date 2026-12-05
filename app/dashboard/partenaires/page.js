"use client";

import { useMemo, useState } from "react";

const INITIAL_PARTNERS = [
  {
    id: "PAR-001",
    nom: "Clinique Akdital Casablanca",
    type: "Clinique",
    adresse: "12 Boulevard Anfa, Casablanca",
    telephone: "+212 522 12 34 56",
    email: "contact@akdital-clinique.ma",
    contact: "Dr. Sara El Mansouri",
    conditionsCommerciales: "Paiement a 30 jours, remise 8%",
    statut: "Actif",
    dateCreation: "2026-01-12",
    notes: "Partenaire prioritaire pour anatomopathologie.",
  },
  {
    id: "PAR-002",
    nom: "Laboratoire Atlas Bio",
    type: "Laboratoire",
    adresse: "45 Rue Taddart, Rabat",
    telephone: "+212 537 98 76 54",
    email: "partenariat@atlasbio.ma",
    contact: "M. Yassine Berrada",
    conditionsCommerciales: "Facturation mensuelle, remise 5%",
    statut: "Actif",
    dateCreation: "2026-02-03",
    notes: "Envoi regulier d'echantillons externes.",
  },
  {
    id: "PAR-003",
    nom: "Centre Oncologie Al Amal",
    type: "Centre medical",
    adresse: "Avenue Hassan II, Marrakech",
    telephone: "+212 524 44 11 22",
    email: "coordination@alamal.ma",
    contact: "Dr. Imane Saidi",
    conditionsCommerciales: "Paiement comptant",
    statut: "Inactif",
    dateCreation: "2025-11-20",
    notes: "Suspendu temporairement en attente de renouvellement.",
  },
  {
    id: "PAR-004",
    nom: "Hopital Ibn Sina",
    type: "Hopital",
    adresse: "Rue de l'Hopital, Rabat",
    telephone: "+212 537 67 45 00",
    email: "partenaires@ibnsina.ma",
    contact: "Pr. Nadia Touzani",
    conditionsCommerciales: "Convention annuelle",
    statut: "Actif",
    dateCreation: "2026-03-08",
    notes: "Convention institutionnelle avec fort volume.",
  },
  {
    id: "PAR-005",
    nom: "PharmaPlus Distribution",
    type: "Fournisseur",
    adresse: "Zone industrielle Sidi Maarouf, Casablanca",
    telephone: "+212 522 88 70 70",
    email: "support@pharmaplus.ma",
    contact: "Mme. Leila Chraibi",
    conditionsCommerciales: "Paiement a 45 jours",
    statut: "Actif",
    dateCreation: "2026-04-01",
    notes: "Fournisseur consommables laboratoire.",
  },
];

const EMPTY_FORM = {
  id: "",
  nom: "",
  type: "",
  adresse: "",
  telephone: "",
  email: "",
  contact: "",
  conditionsCommerciales: "",
  statut: "Actif",
  dateCreation: "",
  notes: "",
};

const PARTNER_TYPES = [
  "Clinique",
  "Hopital",
  "Laboratoire",
  "Centre medical",
  "Fournisseur",
  "Assurance",
  "Autre",
];

function formatDate(date) {
  if (!date) return "-";
  return new Date(date).toLocaleDateString("fr-FR");
}

export default function PartenairesPage() {
  const [partners, setPartners] = useState(INITIAL_PARTNERS);
  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [showFormModal, setShowFormModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedPartner, setSelectedPartner] = useState(null);
  const [editingPartnerId, setEditingPartnerId] = useState(null);
  const [formData, setFormData] = useState({
    ...EMPTY_FORM,
    dateCreation: new Date().toISOString().split("T")[0],
  });

  const partnersPerPage = 5;

  const filteredPartners = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return partners;

    return partners.filter((partner) =>
      [
        partner.id,
        partner.nom,
        partner.type,
        partner.adresse,
        partner.telephone,
        partner.email,
        partner.contact,
        partner.conditionsCommerciales,
        partner.statut,
        partner.notes,
      ]
        .join(" ")
        .toLowerCase()
        .includes(term)
    );
  }, [partners, search]);

  const totalPages = Math.max(1, Math.ceil(filteredPartners.length / partnersPerPage));
  const paginatedPartners = filteredPartners.slice(
    (currentPage - 1) * partnersPerPage,
    currentPage * partnersPerPage
  );

  const resetForm = () => {
    setFormData({
      ...EMPTY_FORM,
      dateCreation: new Date().toISOString().split("T")[0],
    });
    setEditingPartnerId(null);
  };

  const openCreateModal = () => {
    resetForm();
    setShowFormModal(true);
  };

  const openEditModal = (partner) => {
    setFormData(partner);
    setEditingPartnerId(partner.id);
    setShowFormModal(true);
  };


  const closeModals = () => {
    setShowFormModal(false);
    setShowDeleteModal(false);
    setSelectedPartner(null);
    resetForm();
  };

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = () => {
    if (
      !formData.nom ||
      !formData.type ||
      !formData.adresse ||
      !formData.telephone ||
      !formData.email ||
      !formData.contact ||
      !formData.conditionsCommerciales ||
      !formData.dateCreation
    ) {
      alert("Veuillez remplir tous les champs obligatoires.");
      return;
    }

    if (editingPartnerId) {
      setPartners((prev) =>
        prev.map((partner) =>
          partner.id === editingPartnerId ? { ...formData, id: editingPartnerId } : partner
        )
      );
    } else {
      const newPartner = {
        ...formData,
        id: `PAR-${String(partners.length + 1).padStart(3, "0")}`,
      };
      setPartners((prev) => [newPartner, ...prev]);
    }

    closeModals();
    setCurrentPage(1);
  };

  const handleDelete = () => {
    if (!selectedPartner) return;
    setPartners((prev) => prev.filter((partner) => partner.id !== selectedPartner.id));
    setShowDeleteModal(false);
    setSelectedPartner(null);
    setCurrentPage(1);
  };

  return (
    <div className="p-6 text-gray-600 bg-blue-50">
      <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-700">Partenaires</h1>
          <p className="mt-1 text-sm text-gray-500">
            Gérez les partenaires de votre laboratoire, leurs informations et leurs statuts.
          </p>
        </div>

        <button
          onClick={openCreateModal}
          className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 font-semibold text-white shadow-sm transition hover:bg-blue-700"
        >
          <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          Ajouter Partenaire
        </button>
      </div>

      <div className="mb-4 grid gap-4 md:grid-cols-[1fr_auto]">
        <input
          type="text"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setCurrentPage(1);
          }}
          placeholder="Rechercher par ID, nom, type, email, contact..."
          className="w-full rounded-lg border border-gray-300 bg-white p-3 text-gray-600 shadow-sm outline-none transition focus:border-gray-500"
        />

        <div className="rounded-lg border border-gray-300 bg-white px-4 py-3 text-sm text-gray-500 shadow-sm">
          Total: <span className="font-semibold text-gray-700">{filteredPartners.length}</span>
        </div>
      </div>

      <div className="overflow-x-auto rounded-lg border border-gray-300 bg-white p-5 shadow-sm">
        <table className="min-w-full text-sm">
          <thead>
            <tr className="border-b border-gray-300 text-left text-gray-700">
              <th className="py-3">ID Partenaire</th>
              <th className="py-3">Nom Partenaire</th>
              <th className="py-3">Type</th>
              <th className="py-3">Telephone</th>
              <th className="py-3">Email</th>
              <th className="py-3">Personne Contact</th>
              <th className="py-3">Statut</th>
              <th className="py-3">Date de Creation</th>
              <th className="py-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {paginatedPartners.length > 0 ? (
              paginatedPartners.map((partner) => (
                <tr
                  key={partner.id}
                  className="border-b border-gray-300/70 transition-colors hover:bg-gray-50"
                >
                  <td className="py-3 font-semibold">{partner.id}</td>
                  <td className="py-3">{partner.nom}</td>
                  <td className="py-3">{partner.type}</td>
                  <td className="py-3">{partner.telephone}</td>
                  <td className="py-3">{partner.email}</td>
                  <td className="py-3">{partner.contact}</td>
                  <td className="py-3">
                    <span
                      className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
                        partner.statut === "Actif"
                          ? "bg-green-100 text-green-800"
                          : "bg-gray-100 text-gray-500"
                      }`}
                    >
                      {partner.statut}
                    </span>
                  </td>
                  <td className="py-3">{formatDate(partner.dateCreation)}</td>
                  <td className="py-3">
                    <div className="flex flex-wrap gap-2">
                      <button
                        onClick={() => setSelectedPartner(partner)}
                        className="rounded-lg bg-gray-50 px-3 py-1 text-xs font-semibold text-gray-700 transition hover:bg-gray-100"
                      >
                        Voir
                      </button>
                      <button
                        onClick={() => openEditModal(partner)}
                        className="rounded-lg bg-blue-100 px-3 py-1 text-xs font-semibold text-gray-800 transition hover:bg-blue-200"
                      >
                        Modifier
                      </button>
                      
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={9} className="py-8 text-center text-gray-500">
                  Aucun partenaire trouve.
                </td>
              </tr>
            )}
          </tbody>
        </table>

        <div className="mt-5 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <p className="text-sm text-gray-500">
            Page <span className="font-semibold text-gray-700">{currentPage}</span> sur{" "}
            <span className="font-semibold text-gray-700">{totalPages}</span>
          </p>

          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
              disabled={currentPage === 1}
              className="rounded-lg bg-gray-100 px-4 py-2 text-sm font-medium text-gray-600 transition hover:bg-[color:var(--brand-primary)]/15 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Precedent
            </button>

            {Array.from({ length: totalPages }, (_, index) => index + 1).map((page) => (
              <button
                key={page}
                onClick={() => setCurrentPage(page)}
                className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
                  currentPage === page
                    ? "bg-[color:var(--brand-secondary)] text-white"
                    : "bg-gray-100 text-gray-600 hover:bg-[color:var(--brand-primary)]/15"
                }`}
              >
                {page}
              </button>
            ))}

            <button
              onClick={() => setCurrentPage((prev) => Math.min(totalPages, prev + 1))}
              disabled={currentPage === totalPages}
              className="rounded-lg bg-gray-100 px-4 py-2 text-sm font-medium text-gray-600 transition hover:bg-[color:var(--brand-primary)]/15 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Suivant
            </button>
          </div>
        </div>
      </div>

      {selectedPartner && !showDeleteModal && !showFormModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[rgba(30,58,138,0.45)] p-4">
          <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-lg border border-gray-300 bg-white p-6 shadow-lg">
            <div className="mb-6 flex items-center justify-between border-b border-gray-300 pb-4">
              <h2 className="text-2xl font-bold text-gray-700">
                Details du partenaire {selectedPartner.id}
              </h2>
              <button
                onClick={() => setSelectedPartner(null)}
                className="text-3xl font-light text-gray-700/50 hover:text-gray-700"
              >
                ×
              </button>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              {[
                ["Nom Partenaire", selectedPartner.nom],
                ["Type de Partenaire", selectedPartner.type],
                ["Adresse", selectedPartner.adresse],
                ["Telephone", selectedPartner.telephone],
                ["Email", selectedPartner.email],
                ["Personne Contact", selectedPartner.contact],
                ["Conditions Commerciales", selectedPartner.conditionsCommerciales],
                ["Statut", selectedPartner.statut],
                ["Date de Creation", formatDate(selectedPartner.dateCreation)],
                ["Notes", selectedPartner.notes || "-"],
              ].map(([label, value]) => (
                <div
                  key={label}
                  className={`rounded-lg border border-gray-300 bg-gray-50 p-4 ${
                    label === "Notes" ? "md:col-span-2" : ""
                  }`}
                >
                  <p className="text-xs font-semibold uppercase tracking-wide text-gray-700/70">
                    {label}
                  </p>
                  <p className="mt-2 text-sm text-gray-600">{value}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {showFormModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[rgba(30,58,138,0.45)] p-4">
          <div className="max-h-[92vh] w-full max-w-5xl overflow-y-auto rounded-lg border border-gray-300 bg-white p-6 shadow-xl">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold text-gray-700">
                  {editingPartnerId ? "Modifier le partenaire" : "Ajouter un partenaire"}
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                  Renseignez les informations du partenaire.
                </p>
              </div>
              <button
                onClick={closeModals}
                className="text-3xl font-light text-gray-700/50 hover:text-gray-700"
              >
                ×
              </button>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              {[
                ["Nom Partenaire", "nom", "text"],
                ["Type de Partenaire", "type", "select"],
                ["Adresse", "adresse", "text"],
                ["Telephone", "telephone", "text"],
                ["Email", "email", "email"],
                ["Personne Contact", "contact", "text"],
                ["Conditions Commerciales", "conditionsCommerciales", "text"],
                ["Statut", "statut", "selectStatus"],
                ["Date de Creation", "dateCreation", "date"],
              ].map(([label, field, type]) => (
                <div key={field} className={field === "conditionsCommerciales" ? "md:col-span-2" : ""}>
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    {label}
                  </label>

                  {type === "select" ? (
                    <select
                      value={formData[field]}
                      onChange={(e) => handleChange(field, e.target.value)}
                      className="w-full rounded-lg border border-gray-300 bg-white p-3 text-gray-600 outline-none transition focus:border-gray-500"
                    >
                      <option value="">Choisir un type</option>
                      {PARTNER_TYPES.map((partnerType) => (
                        <option key={partnerType} value={partnerType}>
                          {partnerType}
                        </option>
                      ))}
                    </select>
                  ) : type === "selectStatus" ? (
                    <select
                      value={formData[field]}
                      onChange={(e) => handleChange(field, e.target.value)}
                      className="w-full rounded-lg border border-gray-300 bg-white p-3 text-gray-600 outline-none transition focus:border-gray-500"
                    >
                      <option value="Actif">Actif</option>
                      <option value="Inactif">Inactif</option>
                    </select>
                  ) : (
                    <input
                      type={type}
                      value={formData[field]}
                      onChange={(e) => handleChange(field, e.target.value)}
                      className="w-full rounded-lg border border-gray-300 bg-white p-3 text-gray-600 outline-none transition focus:border-gray-500"
                    />
                  )}
                </div>
              ))}

              <div className="md:col-span-2">
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Notes
                </label>
                <textarea
                  rows={4}
                  value={formData.notes}
                  onChange={(e) => handleChange("notes", e.target.value)}
                  className="w-full rounded-lg border border-gray-300 bg-white p-3 text-gray-600 outline-none transition focus:border-gray-500"
                />
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-3 border-t border-gray-300 pt-4">
              <button
                onClick={closeModals}
                className="rounded-lg bg-gray-100 px-4 py-2 text-gray-600 transition hover:bg-[color:var(--brand-primary)]/15"
              >
                Annuler
              </button>
              <button
                onClick={handleSubmit}
                className="rounded-lg bg-blue-600 px-4 py-2 font-semibold text-white transition hover:bg-blue-700"
              >
                {editingPartnerId ? "Enregistrer les modifications" : "Ajouter le partenaire"}
              </button>
            </div>
          </div>
        </div>
      )}

      {showDeleteModal && selectedPartner && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[rgba(30,58,138,0.45)] p-4">
          <div className="w-full max-w-md rounded-lg border border-gray-300 bg-white p-6 shadow-xl">
            <h2 className="text-xl font-bold text-[color:var(--danger-ink)]">Supprimer le partenaire</h2>
            <p className="mt-3 text-sm text-gray-600">
              Voulez-vous vraiment supprimer <span className="font-semibold">{selectedPartner.nom}</span> ?
            </p>

            <div className="mt-6 flex justify-end gap-3">
              <button
                onClick={closeModals}
                className="rounded-lg bg-gray-100 px-4 py-2 text-gray-600 transition hover:bg-[color:var(--brand-primary)]/15"
              >
                Annuler
              </button>
              <button
                onClick={handleDelete}
                className="rounded-lg bg-[color:var(--danger-ink)] px-4 py-2 font-semibold text-white transition hover:opacity-90"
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
