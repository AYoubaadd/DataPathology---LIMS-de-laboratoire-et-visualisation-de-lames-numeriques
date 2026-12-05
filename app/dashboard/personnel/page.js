"use client";

import { useMemo, useState } from "react";

const INITIAL_STAFF = [
  {
    id: "EMP-001",
    nom: "El Mansouri",
    prenom: "Sara",
    role: "Pathologiste",
    qualification: "Docteur en medecine",
    specialite: "Anatomopathologie",
    email: "s.elmansouri@lims.ma",
    telephone: "+212 661 12 34 56",
    dateEmbauche: "2024-03-10",
    statut: "Actif",
    droitsAcces: "Complet",
    notes: "Responsable des validations des comptes rendus.",
  },
  {
    id: "EMP-002",
    nom: "Bennani",
    prenom: "Youssef",
    role: "Technicien",
    qualification: "Licence biologie",
    specialite: "Histologie",
    email: "y.bennani@lims.ma",
    telephone: "+212 662 44 11 09",
    dateEmbauche: "2025-01-18",
    statut: "Actif",
    droitsAcces: "Standard",
    notes: "Supervision de la preparation des lames.",
  },
  {
    id: "EMP-003",
    nom: "Tazi",
    prenom: "Nadia",
    role: "Biologiste",
    qualification: "PhD Biologie Moleculaire",
    specialite: "Biologie moleculaire",
    email: "n.tazi@lims.ma",
    telephone: "+212 663 88 55 40",
    dateEmbauche: "2023-09-04",
    statut: "Actif",
    droitsAcces: "Complet",
    notes: "Referente pour les analyses moleculaires.",
  },
  {
    id: "EMP-004",
    nom: "Alaoui",
    prenom: "Karim",
    role: "Secretaire medicale",
    qualification: "Diplome secretariat medical",
    specialite: "",
    email: "k.alaoui@lims.ma",
    telephone: "+212 664 77 21 30",
    dateEmbauche: "2025-07-12",
    statut: "Inactif",
    droitsAcces: "Limite",
    notes: "En conge longue duree.",
  },
  {
    id: "EMP-005",
    nom: "Chraibi",
    prenom: "Leila",
    role: "Administrateur SIL",
    qualification: "Ingenieure systemes",
    specialite: "Administration SIL",
    email: "l.chraibi@lims.ma",
    telephone: "+212 665 90 14 22",
    dateEmbauche: "2022-11-01",
    statut: "Actif",
    droitsAcces: "Admin",
    notes: "Gestion des profils et des habilitations.",
  },
];

const EMPTY_FORM = {
  id: "",
  nom: "",
  prenom: "",
  role: "",
  qualification: "",
  specialite: "",
  email: "",
  telephone: "",
  dateEmbauche: "",
  statut: "Actif",
  droitsAcces: "Standard",
  notes: "",
};

const ROLE_OPTIONS = [
  "Pathologiste",
  "Biologiste",
  "Technicien",
  "Secretaire medicale",
  "Administrateur SIL",
  "Cadre de sante",
  "Autre",
];

const ACCESS_OPTIONS = ["Limite", "Standard", "Complet", "Admin"];

const HISTORY_TYPE_LABELS = {
  CREATE: { label: "Creation", className: "bg-blue-100 text-blue-700" },
  UPDATE: { label: "Modification", className: "bg-blue-50 text-blue-700" },
};

function formatDate(date) {
  if (!date) return "-";
  return new Date(date).toLocaleDateString("fr-FR");
}

function getCurrentUser() {
  if (typeof window !== "undefined") {
    return localStorage.getItem("userName") || "Administrateur";
  }
  return "Administrateur";
}

export default function PersonnelPage() {
  const [staff, setStaff] = useState(INITIAL_STAFF);
  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [showFormModal, setShowFormModal] = useState(false);
  const [editingEmployeeId, setEditingEmployeeId] = useState(null);
  const [formData, setFormData] = useState({
    ...EMPTY_FORM,
    dateEmbauche: new Date().toISOString().split("T")[0],
  });

  const [history, setHistory] = useState([]);
  const [historyPage, setHistoryPage] = useState(1);
  const historyPerPage = 5;

  const employeesPerPage = 5;

  const filteredStaff = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return staff;

    return staff.filter((employee) =>
      [
        employee.id,
        employee.nom,
        employee.prenom,
        employee.role,
        employee.qualification,
        employee.specialite,
        employee.email,
        employee.telephone,
        employee.dateEmbauche,
        employee.statut,
        employee.droitsAcces,
        employee.notes,
      ]
        .join(" ")
        .toLowerCase()
        .includes(term)
    );
  }, [staff, search]);

  const totalPages = Math.max(1, Math.ceil(filteredStaff.length / employeesPerPage));
  const paginatedStaff = filteredStaff.slice(
    (currentPage - 1) * employeesPerPage,
    currentPage * employeesPerPage
  );

  const resetForm = () => {
    setFormData({
      ...EMPTY_FORM,
      dateEmbauche: new Date().toISOString().split("T")[0],
    });
    setEditingEmployeeId(null);
  };

  const openFormModal = (employee = null) => {
    if (employee) {
      setFormData({ ...employee });
      setEditingEmployeeId(employee.id);
    } else {
      resetForm();
    }
    setShowFormModal(true);
  };

  const closeFormModal = () => {
    resetForm();
    setShowFormModal(false);
  };


 

  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();
    if (editingEmployeeId) {
      // Update existing employee
      setStaff((prev) =>
        prev.map((emp) => (emp.id === editingEmployeeId ? { ...formData } : emp))
      );
      setHistory((prev) => [
        {
          id: Date.now(),
          type: "UPDATE",
          employeeId: editingEmployeeId,
          timestamp: new Date().toISOString(),
          user: getCurrentUser(),
          changes: formData,
        },
        ...prev,
      ]);
    } else {
      // Create new employee
      const newEmployee = { ...formData, id: `EMP-${Date.now()}` };
      setStaff((prev) => [newEmployee, ...prev]);
      setHistory((prev) => [
        {
          id: Date.now(),
          type: "CREATE",
          employeeId: newEmployee.id,
          timestamp: new Date().toISOString(),
          user: getCurrentUser(),
          changes: newEmployee,
        },
        ...prev,
      ]);
    }
    closeFormModal();
  };

 

  const totalHistoryPages = Math.max(1, Math.ceil(history.length / historyPerPage));
  const paginatedHistory = history.slice(
    (historyPage - 1) * historyPerPage,
    historyPage * historyPerPage
  );

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">Gestion du Personnel</h1>
      <p className="mb-6 text-gray-600">
        Gérez les membres du personnel de votre laboratoire, leurs rôles, qualifications et accès au système.
      </p>

      {/* Search and Add Button */}
      <div className="flex justify-between items-center mb-4">
        <input
          type="text"
          placeholder="Rechercher par nom, role, email..."
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setCurrentPage(1);
          }}
          className="border p-2 rounded w-full max-w-sm"
        />
        <button
          onClick={() => openFormModal()}
          className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 font-semibold text-white shadow-sm transition hover:bg-blue-700 cursor-pointer"
        >
          <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
               Ajouter
        </button>
      </div>

      {/* Employee Table */}
      <div className="overflow-x-auto">
        <table className="min-w-full bg-white border">
          <thead>
            <tr>
              <th className="py-2 px-4 border-b">ID</th>
              <th className="py-2 px-4 border-b">Nom</th>
              <th className="py-2 px-4 border-b">Prenom</th>
              <th className="py-2 px-4 border-b">Role</th>
              <th className="py-2 px-4 border-b">Qualification</th>
              <th className="py-2 px-4 border-b">Specialite</th>
              <th className="py-2 px-4 border-b">Email</th>
              <th className="py-2 px-4 border-b">Telephone</th>
              <th className="py-2 px-4 border-b">Date Embauche</th>
              <th className="py-2 px-4 border-b">Statut</th>
              <th className="py-2 px-4 border-b">Droits Acces</th>
              <th className="py-2 px-4 border-b">Actions</th>
            </tr>
          </thead>
          <tbody>
            {paginatedStaff.map((employee) => (
              <tr key={employee.id} className="hover:bg-gray-50">
                <td className="py-2 px-4 border-b">{employee.id}</td>
                <td className="py-2 px-4 border-b">{employee.nom}</td>
                <td className="py-2 px-4 border-b">{employee.prenom}</td>
                <td className="py-2 px-4 border-b">{employee.role}</td>
                <td className="py-2 px-4 border-b">{employee.qualification}</td>
                <td className="py-2 px-4 border-b">{employee.specialite || "-"}</td>
                <td className="py-2 px-4 border-b">{employee.email}</td>
                <td className="py-2 px-4 border-b">{employee.telephone}</td>
                <td className="py-2 px-4 border-b">{formatDate(employee.dateEmbauche)}</td>
                <td className="py-2 px-4 border-b">{employee.statut}</td>
                <td className="py-2 px-4 border-b">{employee.droitsAcces}</td>
                <td className="py-2 px-4 border-b">
                  <button
                    onClick={() => openFormModal(employee)}
                    className="bg-blue-400 text-white px-2 py-1 rounded hover:bg-yellow-600 mr-2"
                  >
                    Editer
                  </button>
                 
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="flex justify-center items-center mt-4">
        <button
          onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
          disabled={currentPage === 1}
          className="px-3 py-1 bg-gray-300 rounded disabled:opacity-50 mr-2"
        >
          Précédent
        </button>
        <span>
          Page {currentPage} sur {totalPages}
        </span>
        <button
          onClick={() => setCurrentPage((prev) => Math.min(totalPages, prev + 1))}
          disabled={currentPage === totalPages}
          className="px-3 py-1 bg-gray-300 rounded disabled:opacity-50 ml-2"
        >
          Suivant
        </button>
      </div>

      {/* Form Modal */}
      {showFormModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
          <div className="bg-white p-6 rounded w-full max-w-lg">
            <h2 className="text-xl font-bold mb-4">
              {editingEmployeeId ? "Editer Employé" : "Ajouter Employé"}
            </h2>
            <form onSubmit={handleFormSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block mb-1">Nom</label>
                  <input
                    type="text"
                    name="nom"
                    value={formData.nom}
                    onChange={handleFormChange}
                    required
                    className="border p-2 rounded w-full"
                  />
                </div>
                <div>
                  <label className="block mb-1">Prenom</label>
                  <input
                    type="text"
                    name="prenom"
                    value={formData.prenom}
                    onChange={handleFormChange}
                    required
                    className="border p-2 rounded w-full"
                  />
                </div>
                <div>
                  <label className="block mb-1">Role</label>
                  <select
                    name="role"
                    value={formData.role}
                    onChange={handleFormChange}
                    required
                    className="border p-2 rounded w-full"
                  >
                    <option value="">Sélectionner un role</option>
                    {ROLE_OPTIONS.map((role) => (
                      <option key={role} value={role}>
                        {role}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block mb-1">Qualification</label>
                  <input
                    type="text"
                    name="qualification"
                    value={formData.qualification}
                    onChange={handleFormChange}
                    required
                    className="border p-2 rounded w-full"
                  />
                </div>
                <div>
                  <label className="block mb-1">Specialite</label>
                  <input
                    type="text"
                    name="specialite"
                    value={formData.specialite}
                    onChange={handleFormChange}
                    className="border p-2 rounded w-full"
                  />
                </div>
                <div>
                  <label className="block mb-1">Email</label>
                  <input
                    type="email"                    name="email"
                    value={formData.email}
                    onChange={handleFormChange}
                    required
                    className="border p-2 rounded w-full"
                  />
                </div>
                <div>
                  <label className="block mb-1">Telephone</label>
                  <input
                    type="text"
                    name="telephone"
                    value={formData.telephone}
                    onChange={handleFormChange}
                    required
                    className="border p-2 rounded w-full"
                  />
                </div>
                <div>
                  <label className="block mb-1">Date Embauche</label>
                  <input
                    type="date"
                    name="dateEmbauche"                 value={formData.dateEmbauche}
                    onChange={handleFormChange}
                    required
                    className="border p-2 rounded w-full"
                  />
                </div>
                <div>
                  <label className="block mb-1">Statut</label>
                  <select
                    name="statut"
                    value={formData.statut}
                    onChange={handleFormChange}
                    required
                    className="border p-2 rounded w-full"
                  >
                    <option value="Actif">Actif</option>
                    <option value="Inactif">Inactif</option>
                  </select>
                </div>
                <div>
                  <label className="block mb-1">Droits Acces</label>
                  <select
                    name="droitsAcces"
                    value={formData.droitsAcces}
                    onChange={handleFormChange}
                    required
                    className="border p-2 rounded w-full"
                  >
                    {ACCESS_OPTIONS.map((access) => (
                      <option key={access} value={access}>
                        {access}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label className="block mb-1">Notes</label>
                <textarea
                  name="notes"
                  value={formData.notes}
                  onChange={handleFormChange}
                  className="border p-2 rounded w-full"
                />
              </div>
              <div className="flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={closeFormModal}
                  className="px-4 py-2 bg-gray-300 rounded hover:bg-gray-400"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-600"
                >
                  {editingEmployeeId ? "Enregistrer" : "Ajouter"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    

      {/* History Section */}
      <div className="mt-8">
        <h2 className="text-xl font-bold mb-4">Historique des modifications</h2>
        <div className="overflow-x-auto">
          <table className="min-w-full bg-white border">
            <thead>
              <tr>
                <th className="py-2 px-4 border-b">Type</th>
                <th className="py-2 px-4 border-b">Employé ID</th>
                <th className="py-2 px-4 border-b">Utilisateur</th>
                <th className="py-2 px-4 border-b">Date</th>
                <th className="py-2 px-4 border-b">Détails</th>
              </tr>
            </thead>
            <tbody>
              {paginatedHistory.map((entry) => (
                <tr key={entry.id} className="hover:bg-gray-50">
                  <td className={`py-2 px-4 border-b ${HISTORY_TYPE_LABELS[entry.type].className}`}>
                    {HISTORY_TYPE_LABELS[entry.type].label}
                  </td>
                  <td className="py-2 px-4 border-b">{entry.employeeId}</td>
                  <td className="py-2 px-4 border-b">{entry.user}</td>
                  <td className="py-2 px-4 border-b">{formatDate(entry.timestamp)}</td>
                  <td className="py-2 px-4 border-b">
                    <pre className="text-xs bg-gray-100 p-2 rounded overflow-x-auto">
                      {JSON.stringify(entry.changes, null, 2)}
                    </pre>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {/* History Pagination */}
        <div className="flex justify-center items-center mt-4">
          <button
            onClick={() => setHistoryPage((prev) => Math.max(1, prev - 1))}
            disabled={historyPage === 1}
            className="px-3 py-1 bg-gray-300 rounded disabled:opacity-50 mr-2"
          >
            Précédent
          </button>
          <span>
            Page {historyPage} sur {totalHistoryPages}
          </span>
          <button
            onClick={() => setHistoryPage((prev) => Math.min(totalHistoryPages, prev + 1))}
            disabled={historyPage === totalHistoryPages}
            className="px-3 py-1 bg-gray-300 rounded disabled:opacity-50 ml-2"
          >
            Suivant
          </button>
        </div>
      </div>
    </div>
  );
}