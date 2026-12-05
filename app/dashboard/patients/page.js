"use client";
import { useState } from "react";
import Link from "next/link";
import Image from "next/image";

export default function PatientsPage() {
  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [showModal, setShowModal] = useState(false);
  const [showWSIModal, setShowWSIModal] = useState(false);

  const [patients, setPatients] = useState([
    {
      id: "P001",
      nom: "Ahmed",
      prenom: "mohamed",
      sexe: "Homme",
      dateNaissance: "1990-05-15",
      cin: "12345678",
      telephone: "+212 60 123 456",
      email: "ali.ahmed@email.com",
      ville: "Casablanca",
      assurance: true,
      typeAssurance: "AMO",
      numeroDossier: "DOS-2026-001",
      dateCreation: "06/04/2026",
      status: "En cours",
      hasWSI: true
    },
    {
      id: "P002",
      nom: "Ben",
      prenom: "Sara",
      sexe: "Femme",
      dateNaissance: "1985-08-22",
      cin: "87654321",
      telephone: "+212 61 987 654",
      email: "sara.ben@email.com",
      ville: "Casablanca",
      assurance: false,
      typeAssurance: "",
      numeroDossier: "DOS-2026-002",
      dateCreation: "05/04/2026",
      status: "Terminé",
      hasWSI: false
    },
    {
        id: "P003",
        nom: "Youssef",
        prenom: "Ayoub",
        sexe: "Homme",
        dateNaissance: "1978-12-10",
        cin: "11223344",
        telephone: "+212 62 555 666",
        email: "ayoub.youssef@email.com",
        ville: "Casablanca",
        assurance: true,
        typeAssurance: "CNSS",
        numeroDossier: "DOS-2026-003",
        dateCreation: "07/04/2026",
        status: "En cours",
        hasWSI: true

    },
    {
        id: "P004",
        nom: "Leila",
        prenom: "Khaled",
        sexe: "Femme",
        dateNaissance: "1995-03-30",
        cin: "55667788",
        telephone: "+212 63 444 555",
        email: "khaled.leila@email.com",
        ville: "Casablanca",
        assurance: false,
        typeAssurance: "",
        numeroDossier: "DOS-2026-004",
        dateCreation: "08/04/2026",
        status: "En cours",
        hasWSI: false

    }
  ]);

  // FORM STATE
  const [newPatient, setNewPatient] = useState({
    nom: "",
    prenom: "",
    sexe: "",
    dateNaissance: "",
    cin: "",
    telephone: "",
    email: "",
    ville: "",
    assurance: false,
    typeAssurance: "",
    numeroDossier: ""
  });

  const patientsPerPage = 3;

  // 🔍 FILTER
  const filteredPatients = patients.filter((p) =>
    `${p.nom} ${p.prenom}`.toLowerCase().includes(search.toLowerCase()) ||
    p.cin.includes(search) ||
    p.id.includes(search)
  );

  // 📄 PAGINATION
  const indexOfLast = currentPage * patientsPerPage;
  const indexOfFirst = indexOfLast - patientsPerPage;
  const currentPatients = filteredPatients.slice(indexOfFirst, indexOfLast);
  const totalPages = Math.ceil(filteredPatients.length / patientsPerPage);

  // ➕ ADD PATIENT
  const handleAddPatient = () => {
    // Validation des champs obligatoires
    if (!newPatient.nom || !newPatient.prenom || !newPatient.sexe ||
        !newPatient.dateNaissance || !newPatient.cin) {
      alert("Veuillez remplir tous les champs obligatoires");
      return;
    }

    // Générer ID unique
    const id = "P" + Date.now().toString().slice(-6);

    const patientData = {
      ...newPatient,
      id,
      dateCreation: new Date().toLocaleDateString('fr-FR'),
      status: "En cours",
      hasWSI: false
    };

    setPatients([patientData, ...patients]);
    setShowModal(false);

    // Reset form
    setNewPatient({
      nom: "",
      prenom: "",
      sexe: "",
      dateNaissance: "",
      cin: "",
      telephone: "",
      email: "",
      ville: "",
      assurance: false,
      typeAssurance: "",
      numeroDossier: ""
    });
  };



  return (
    <div className="p-6 bg-blue-50">

      {/* HEADER */}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-xl font-bold text-gray-700">Gestion des Patients</h1>
        <p className="text-gray-600">
          Gérez les informations de vos patients, leurs dossiers et leurs Whole Slide Images (WSI).
        </p>

        <button
          onClick={() => setShowModal(true)}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 cursor-pointer"
        >
          + Ajouter Patient
        </button>
      </div>

      {/* SEARCH */}
      <input
        type="text"
        placeholder="Rechercher par nom, prénom, CIN ou ID..."
        className="mb-4 p-3 border rounded-lg w-full md:w-1/3 text-gray-700"
        value={search}
        onChange={(e) => {
          setSearch(e.target.value);
          setCurrentPage(1);
        }}
      />

      {/* TABLE */}
      <div className="bg-white rounded-lg shadow p-5 text-gray-700">
        <table className="w-full">
          <thead>
            <tr className="text-gray-500 border-b">
              <th>ID</th>
              <th>Nom & Prénom</th>
              <th>CIN</th>
              <th>Sexe</th>
              <th>Date naissance</th>
              <th>Contact</th>
              <th>Assurance</th>
              <th>Statut</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {currentPatients.map((p) => (
              <tr key={p.id} className="border-b hover:bg-gray-50">
                <td className="py-3 font-medium">{p.id}</td>
                <td>{p.nom} {p.prenom}</td>
                <td>{p.cin}</td>
                <td>{p.sexe}</td>
                <td>{new Date(p.dateNaissance).toLocaleDateString('fr-FR')}</td>
                <td>
                  <div className="text-sm">
                    <div>{p.telephone}</div>
                    <div className="text-gray-500">{p.email}</div>
                  </div>
                </td>
                <td>
                  {p.assurance ? (
                    <span className="bg-blue-100 text-green-800 px-2 py-1 rounded text-xs">
                      {p.typeAssurance}
                    </span>
                  ) : (
                    <span className="bg-gray-100 text-gray-600 px-2 py-1 rounded text-xs">
                      Non assuré
                    </span>
                  )}
                </td>
                <td>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                    p.status === "En cours"
                      ? "bg-gray-100 text-gray-700"
                      : "bg-blue-100 text-green-800"
                  }`}>
                    {p.status}
                  </span>
                </td>
                <td>
                  <div className="flex space-x-2">
                    <Link
                      href={`/dashboard/patients/${p.id}`}
                      className="text-gray-700 hover:text-gray-900"
                    >
                      Voir détails
                    </Link>
                 
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* PAGINATION */}
        <div className="mt-4 flex justify-center space-x-2">
          {[...Array(totalPages)].map((_, i) => (
            <button
              key={i}
              onClick={() => setCurrentPage(i + 1)}
              className={`px-3 py-1 rounded ${
                currentPage === i + 1
                  ? "bg-blue-600 text-white"
                  : "bg-gray-200 text-gray-700"
              }`}
            >
              {i + 1}
            </button>
          ))}
        </div>
      </div>

      {/* MODAL */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex justify-center items-center z-50">
          <div className="bg-white p-6 rounded-lg w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-lg">

            <h2 className="text-xl font-bold mb-6 text-gray-700">Ajouter un Nouveau Patient</h2>

            {/* Informations de base */}
            <div className="mb-6">
              <h3 className="text-lg font-semibold mb-3 text-gray-800 border-b pb-2">
                Informations de Base <span className="text-blue-500">*</span>
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <input
                  type="text"
                  placeholder="Nom *"
                  className="p-3 border rounded-lg text-gray-700"
                  value={newPatient.nom}
                  onChange={(e) => setNewPatient({ ...newPatient, nom: e.target.value })}
                />
                <input
                  type="text"
                  placeholder="Prénom *"
                  className="p-3 border rounded-lg text-gray-700"
                  value={newPatient.prenom}
                  onChange={(e) => setNewPatient({ ...newPatient, prenom: e.target.value })}
                />
                <select
                  className="p-3 border rounded-lg text-gray-700"
                  value={newPatient.sexe}
                  onChange={(e) => setNewPatient({ ...newPatient, sexe: e.target.value })}
                >
                  <option value="">Sexe *</option>
                  <option value="Homme">Homme</option>
                  <option value="Femme">Femme</option>
                </select>
                <input
                  type="date"
                  placeholder="Date de naissance *"
                  className="p-3 border rounded-lg text-gray-700"
                  value={newPatient.dateNaissance}
                  onChange={(e) => setNewPatient({ ...newPatient, dateNaissance: e.target.value })}
                />
                <input
                  type="text"
                  placeholder="CIN / ID National *"
                  className="p-3 border rounded-lg text-gray-700"
                  value={newPatient.cin}
                  onChange={(e) => setNewPatient({ ...newPatient, cin: e.target.value })}
                />
                <input
                  type="text"
                  placeholder="Numéro de dossier"
                  className="p-3 border rounded-lg text-gray-700"
                  value={newPatient.numeroDossier}
                  onChange={(e) => setNewPatient({ ...newPatient, numeroDossier: e.target.value })}
                />
              </div>
            </div>

            {/* Informations de contact */}
            <div className="mb-6">
              <h3 className="text-lg font-semibold mb-3 text-gray-800 border-b pb-2">
                Informations de Contact
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <input
                  type="tel"
                  placeholder="Téléphone"
                  className="p-3 border rounded-lg text-gray-700"
                  value={newPatient.telephone}
                  onChange={(e) => setNewPatient({ ...newPatient, telephone: e.target.value })}
                />
                <input
                  type="email"
                  placeholder="Email"
                  className="p-3 border rounded-lg text-gray-700"
                  value={newPatient.email}
                  onChange={(e) => setNewPatient({ ...newPatient, email: e.target.value })}
                />
                <input
                  type="text"
                  placeholder="Ville"
                  className="p-3 border rounded-lg text-gray-700"
                  value={newPatient.ville}
                  onChange={(e) => setNewPatient({ ...newPatient, ville: e.target.value })}
                />
                
              </div>
            </div>

            {/* Informations administratives */}
            <div className="mb-6">
              <h3 className="text-lg font-semibold mb-3 text-gray-800 border-b pb-2">
                Informations Administratives
              </h3>
              <div className="space-y-4">
                <div className="flex items-center space-x-4">
                  <label className="flex items-center">
                    <input
                      type="radio"
                      name="assurance"
                      checked={!newPatient.assurance}
                      onChange={() => setNewPatient({ ...newPatient, assurance: false, typeAssurance: "" })}
                      className="mr-2"
                    />
                    Non assuré
                  </label>
                  <label className="flex items-center">
                    <input
                      type="radio"
                      name="assurance"
                      checked={newPatient.assurance}
                      onChange={() => setNewPatient({ ...newPatient, assurance: true })}
                      className="mr-2"
                    />
                    Assuré
                  </label>
                </div>

                {newPatient.assurance && (
                  <select
                    className="p-3 border rounded-lg text-gray-700 w-full md:w-1/2"
                    value={newPatient.typeAssurance}
                    onChange={(e) => setNewPatient({ ...newPatient, typeAssurance: e.target.value })}
                  >
                    <option value="">Type d&apos;assurance</option>
                    <option value="CNAM">CNAM (Caisse Nationale d&apos;Assurance Maladie)</option>
                    <option value="CNSS">CNSS (Caisse Nationale de Sécurité Sociale)</option>
                    
                    <option value="AMO">AMO </option>
                    <option value="Assurance Privée">Assurance Privée</option>

                    <option value="Mutuelle">Mutuelle</option>
                    <option value="Autre">Autre</option>
                  </select>
                )}
              </div>
            </div>

            <div className="flex justify-end space-x-3 pt-4 border-t">
              <button
                onClick={() => setShowModal(false)}
                className="px-4 py-2 bg-gray-300 rounded-lg text-gray-700 hover:bg-gray-300"
              >
                Annuler
              </button>

              <button
                onClick={handleAddPatient}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
              >
                Ajouter Patient
              </button>
            </div>

          </div>
        </div>
      )}

      {/* WSI MODAL */}
      {showWSIModal && selectedPatientForWSI && (
        <div className="fixed inset-0 bg-black/50 flex justify-center items-center z-50">
          <div className="bg-white p-6 rounded-lg w-full max-w-4xl max-h-[90vh] overflow-y-auto shadow-lg">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold text-gray-700">
                WSI - {selectedPatientForWSI.nom} {selectedPatientForWSI.prenom}
              </h2>
              <button
                onClick={() => setShowWSIModal(false)}
                className="text-gray-500 hover:text-gray-700 text-xl"
              >
                ×
              </button>
            </div>

            <div className="mb-4">
              <p className="text-gray-600">
                Patient ID: {selectedPatientForWSI.id} | CIN: {selectedPatientForWSI.cin}
              </p>
            </div>

            {/* WSI Image Display */}
            <div className="border-2 border-gray-300 rounded-lg p-4 bg-gray-50">
              <div className="text-center">
                <Image
                  src="/wsi-sample.jpeg" // Placeholder image - replace with actual WSI image path
                  alt={`WSI for ${selectedPatientForWSI.nom} ${selectedPatientForWSI.prenom}`}
                  width={800}
                  height={600}
                  className="max-w-full max-h-96 mx-auto rounded-lg shadow-lg"
                  onError={(e) => {
                    e.target.src = "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAwIiBoZWlnaHQ9IjMwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjZGRkIi8+PHRleHQgeD0iNTAlIiB5PSI1MCUiIGZvbnQtc2l6ZT0iMTgiIGZpbGw9IiM5OTkiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGR5PSIuM2VtIj5XU0kgSW1hZ2UgTm90IEF2YWlsYWJsZTwvdGV4dD48L3N2Zz4=";
                  }}
                />
                <p className="mt-2 text-gray-600 text-sm">
                  Whole Slide Image (WSI) - {selectedPatientForWSI.nom} {selectedPatientForWSI.prenom}
                </p>
              </div>
            </div>

            <div className="flex justify-end mt-4">
              <button
                onClick={() => setShowWSIModal(false)}
                className="px-4 py-2 bg-gray-300 rounded-lg text-gray-700 hover:bg-gray-300"
              >
                Fermer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}