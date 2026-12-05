"use client";
import { useParams } from "next/navigation";

export default function PatientDetails() {
  const params = useParams();
  const patientId = params.id;

  // Fake data (remplacer par API plus tard)
  const patient = {
    id: patientId,
    nom: "Ahmed",
    prenom: "Ali",
    sexe: "Homme",
    dateNaissance: "1990-05-15",
    cin: "12345678",
    telephone: "+216 50 123 456",
    email: "ali.ahmed@email.com",
    ville: "Casablanca",
    assurance: true,
    typeAssurance: "CNAM",
    numeroDossier: "DOS-2026-001",
    dateCreation: "06/04/2026"
  };

  const cases = [
    {
      id: "C001",
      type: "Biopsie",
      date: "05/04/2026",
      status: "En cours",
    },
    {
      id: "C002",
      type: "Cytologie",
      date: "02/04/2026",
      status: "Terminé",
    },
  ];

  return (
    <div className="p-6 bg-blue-50">
        {/* bouton retour */}
        <button className="mb-4 bg-gray-200 text-gray-700 hover:bg-gray-300 py-2 px-4 rounded-lg" onClick={() => window.history.back()}>
          ← Retour
        </button>

      {/* HEADER */}
      <h1 className="text-2xl font-bold mb-6 text-gray-700">
        Détails Patient — {patient.name}
      </h1>

      {/* PATIENT INFO */}
      <div className="bg-white p-5 rounded-xl shadow mb-6 text-gray-700">
        <div className="grid gap-6 md:grid-cols-2">
          <div className="space-y-4">
            <div>
              <p className="text-gray-500 text-sm">Identifiant patient</p>
              <p className="font-bold text-gray-700">{patient.id}</p>
            </div>
            <div>
              <p className="text-gray-500 text-sm">Nom</p>
              <p className="font-bold">{patient.nom}</p>
            </div>
            <div>
              <p className="text-gray-500 text-sm">Prénom</p>
              <p className="font-bold">{patient.prenom}</p>
            </div>
            <div>
              <p className="text-gray-500 text-sm">Sexe</p>
              <p className="font-bold">{patient.sexe}</p>
            </div>
            <div>
              <p className="text-gray-500 text-sm">Date de naissance</p>
              <p className="font-bold">{new Date(patient.dateNaissance).toLocaleDateString('fr-FR')}</p>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <p className="text-gray-500 text-sm">CIN / ID national</p>
              <p className="font-bold">{patient.cin}</p>
            </div>
            <div>
              <p className="text-gray-500 text-sm">Téléphone</p>
              <p className="font-bold">{patient.telephone}</p>
            </div>
            <div>
              <p className="text-gray-500 text-sm">Email</p>
              <p className="font-bold">{patient.email}</p>
            </div>
            <div>
              <p className="text-gray-500 text-sm">Adresse</p>
              <p className="font-bold">{patient.ville}, {patient.pays}</p>
            </div>
            <div>
              <p className="text-gray-500 text-sm">Numéro de dossier</p>
              <p className="font-bold">{patient.numeroDossier}</p>
            </div>
          </div>
        </div>

        <div className="mt-6 border-t pt-6">
          <h2 className="text-lg font-semibold text-gray-800 mb-3">Assurance</h2>
          {patient.assurance ? (
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <p className="text-gray-500 text-sm">Assuré</p>
                <p className="font-bold text-blue-700">Oui</p>
              </div>
              <div>
                <p className="text-gray-500 text-sm">Type d&apos;assurance</p>
                <p className="font-bold">{patient.typeAssurance}</p>
              </div>
            </div>
          ) : (
            <p className="font-bold text-blue-600">Non assuré</p>
          )}
        </div>
      </div>

      {/* CASES TABLE */}
      <div className="bg-white p-5 rounded-xl shadow">
        <h2 className="text-lg font-bold mb-4 text-gray-700">Cas médicaux</h2>

        <table className="w-full text-left">

          <thead>
            <tr className="text-gray-500 border-b">
              <th className="py-3">ID Cas</th>
              <th>Type</th>
              <th>Date</th>
              <th>Statut</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {cases.map((c) => (
              <tr key={c.id} className="border-b hover:bg-gray-50 text-gray-700">

                <td className="py-3 font-medium">{c.id}</td>
                <td>{c.type}</td>
                <td>{c.date}</td>

                {/* STATUS */}
                <td>
                  <span
                    className={`px-3 py-1 rounded-full text-sm
                      ${
                        c.status === "En cours"
                          ? "bg-blue-50 text-blue-700"
                          : "bg-blue-100 text-green-800"
                      }`}
                  >
                    {c.status}
                  </span>
                </td>

                {/* ACTIONS */}
                <td className="space-x-3">

                  <button className="text-blue-600 hover:underline">
                    Viewer WSI
                  </button>

                  

                  <button className="text-blue-600 hover:underline">
                    Compte rendu
                  </button>

                </td>

              </tr>
            ))}
          </tbody>

        </table>
      </div>

    </div>
  );
}