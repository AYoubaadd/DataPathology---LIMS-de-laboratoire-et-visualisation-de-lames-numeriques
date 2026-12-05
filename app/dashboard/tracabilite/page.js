"use client";

import { useState, useMemo } from "react";

const logs = [
  {
    id: 1,
    user: "Dr. Ayoub",
    action: "Ajout d’un cas",
    target: "C001",
    date: "08/04/2026 10:30",
    type: "CREATE",
  },
  {
    id: 2,
    user: "Dr. Sara",
    action: "Génération rapport",
    target: "C002",
    date: "08/04/2026 11:00",
    type: "PDF",
  },
  {
    id: 3,
    user: "Dr. Ayoub",
    action: "Signature électronique",
    target: "C002",
    date: "08/04/2026 11:05",
    type: "SIGN",
  },
  {
    id: 4,
    user: "Dr. Youssef",
    action: "Modification cas",
    target: "C003",
    date: "08/04/2026 12:00",
    type: "UPDATE",
  },
  {
    id: 5,
    user: "Dr. Sara",
    action: "Suppression cas",
    target: "C004",
    date: "08/04/2026 13:00",
    type: "DELETE",
  },
  {
    id: 6,
    user: "Dr. Ayoub",
    action: "Création patient",
    target: "P001",
    date: "08/04/2026 14:00",
    type: "CREATE",
  },
];

const typeLabels = {
  CREATE: { label: "Création", className: "bg-blue-100 text-blue-700" },
  UPDATE: { label: "Mise à jour", className: "bg-blue-50 text-blue-700" },
  DELETE: { label: "Suppression", className: "bg-blue-50 text-blue-700" },
  PDF: { label: "PDF", className: "bg-blue-100 text-green-800" },
  SIGN: { label: "Signature", className: "bg-blue-50 text-blue-700" },
};

export default function LogsPage() {
  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [activeType, setActiveType] = useState("ALL");
  const [logsPerPage, setLogsPerPage] = useState(4);

  const availableTypes = ["ALL", ...Array.from(new Set(logs.map((log) => log.type)))];

  const filteredLogs = useMemo(() => {
    const query = search.toLowerCase().trim();
    return logs.filter((log) => {
      const matchesSearch =
        log.user.toLowerCase().includes(query) ||
        log.action.toLowerCase().includes(query) ||
        log.target.toLowerCase().includes(query) ||
        log.date.toLowerCase().includes(query);

      const matchesType = activeType === "ALL" || log.type === activeType;
      return matchesSearch && matchesType;
    });
  }, [search, activeType]);

  const totalPages = Math.max(1, Math.ceil(filteredLogs.length / logsPerPage));
  const currentLogs = filteredLogs.slice((currentPage - 1) * logsPerPage, currentPage * logsPerPage);

  const handleTypeChange = (type) => {
    setActiveType(type);
    setCurrentPage(1);
  };

  const handleSearchChange = (value) => {
    setSearch(value);
    setCurrentPage(1);
  };

  return (
    <div className="p-6">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">Logs de traçabilité</h1>
          <p className="text-sm text-gray-500 mt-2">
            Suivi des actions importantes et des événements utilisateur dans le système.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm">
            <div className="text-sm uppercase tracking-wide text-gray-500">Total logs</div>
            <div className="mt-2 text-2xl font-semibold text-gray-900">{logs.length}</div>
          </div>
          <div className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm">
            <div className="text-sm uppercase tracking-wide text-gray-500">Logs filtrés</div>
            <div className="mt-2 text-2xl font-semibold text-gray-900">{filteredLogs.length}</div>
          </div>
          <div className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm">
            <div className="text-sm uppercase tracking-wide text-gray-500">Page</div>
            <div className="mt-2 text-2xl font-semibold text-gray-900">{currentPage} / {totalPages}</div>
          </div>
        </div>
      </div>

      <div className="mt-8 grid gap-4 lg:grid-cols-[1.6fr_1fr]">
        <div className="space-y-3">
          <label className="block text-sm font-medium text-gray-700">Recherche</label>
          <input
            type="text"
            className="w-full rounded-2xl border border-gray-300 bg-white px-4 py-3 text-gray-900 shadow-sm focus:border-blue-400 focus:outline-none"
            placeholder="Rechercher par utilisateur, action, cible ou date..."
            value={search}
            onChange={(e) => handleSearchChange(e.target.value)}
          />
        </div>

        <div className="space-y-3">
          <label className="block text-sm font-medium text-gray-700">Logs par page</label>
          <select
            className="w-full rounded-2xl border border-gray-300 bg-white px-4 py-3 text-gray-900 shadow-sm focus:border-blue-400 focus:outline-none"
            value={logsPerPage}
            onChange={(e) => {
              setLogsPerPage(Number(e.target.value));
              setCurrentPage(1);
            }}
          >
            {[3, 4, 5, 6].map((size) => (
              <option key={size} value={size}>
                {size} logs par page
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="mt-6 flex flex-wrap gap-2">
        {availableTypes.map((type) => (
          <button
            key={type}
            onClick={() => handleTypeChange(type)}
            className={`rounded-full px-4 py-2 text-sm font-medium transition ${
              activeType === type
                ? "bg-blue-600 text-white shadow"
                : "bg-gray-100 text-gray-700 hover:bg-gray-200"
            }`}
          >
            {type === "ALL" ? "Tous" : typeLabels[type]?.label || type}
          </button>
        ))}
      </div>

      <div className="mt-6 overflow-hidden rounded-3xl border border-gray-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200 text-left text-sm">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-4 font-medium text-gray-500">Utilisateur</th>
                <th className="px-6 py-4 font-medium text-gray-500">Action</th>
                <th className="px-6 py-4 font-medium text-gray-500">Cible</th>
                <th className="px-6 py-4 font-medium text-gray-500">Date</th>
                <th className="px-6 py-4 font-medium text-gray-500">Type</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 bg-white">
              {currentLogs.length > 0 ? (
                currentLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 font-semibold text-gray-800">{log.user}</td>
                    <td className="px-6 py-4 text-gray-700">{log.action}</td>
                    <td className="px-6 py-4 text-gray-700">{log.target}</td>
                    <td className="px-6 py-4 text-gray-600">{log.date}</td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex rounded-full bg-gray-100 px-3 py-1 text-xs font-semibold text-gray-700`}>
                        {typeLabels[log.type]?.label || log.type}
                      </span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5" className="px-6 py-12 text-center text-gray-500">
                    Aucun log ne correspond à votre recherche.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="flex flex-col gap-3 border-t border-gray-200 bg-gray-50 px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-gray-600">
            Affichage de {currentLogs.length} sur {filteredLogs.length} logs
          </p>
          <div className="flex flex-wrap gap-2">
            {Array.from({ length: totalPages }, (_, i) => (
              <button
                key={i}
                onClick={() => setCurrentPage(i + 1)}
                className={`rounded-full px-3 py-1 text-sm font-medium transition ${
                  currentPage === i + 1
                    ? "bg-blue-600 text-white"
                    : "bg-white text-gray-700 border border-gray-200 hover:bg-gray-100"
                }`}
              >
                {i + 1}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
