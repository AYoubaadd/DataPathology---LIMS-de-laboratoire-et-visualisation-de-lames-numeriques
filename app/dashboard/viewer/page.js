"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";

const WSIS_DATA = [
  { id: "WSI001", patient: "Ali Ahmed", scanDate: "2026-04-01", uploadDate: "2026-04-02", status: "Termine", cancer: "EGFR" },
  { id: "WSI002", patient: "Sara Ben", scanDate: "2026-04-03", uploadDate: "2026-04-04", status: "En cours", cancer: "BRCA & HRD" },
  { id: "WSI003", patient: "Fatima Zahra", scanDate: "2026-04-05", uploadDate: "2026-04-06", status: "Urgent", cancer: "EGFR" },
  { id: "WSI004", patient: "Mohamed Hassan", scanDate: "2026-04-07", uploadDate: "2026-04-08", status: "En cours", cancer: "BRCA & HRD" },
  { id: "WSI005", patient: "Layla Ahmed", scanDate: "2026-04-09", uploadDate: "2026-04-10", status: "Urgent", cancer: "BRCA & HRD" },
  { id: "WSI006", patient: "Karim Bouali", scanDate: "2026-04-02", uploadDate: "2026-04-03", status: "Termine" , cancer: "EGFR"},
  { id: "WSI007", patient: "Noor Khalil", scanDate: "2026-04-04", uploadDate: "2026-04-05", status: "En cours", cancer: "BRCA & HRD" },
  { id: "WSI008", patient: "Omar Hassan", scanDate: "2026-04-06", uploadDate: "2026-04-07", status: "Urgent", cancer: "EGFR" },
  { id: "WSI009", patient: "Lina Mourad", scanDate: "2026-04-08", uploadDate: "2026-04-09", status: "Termine", cancer: "BRCA & HRD" },
  { id: "WSI010", patient: "Youssef El Amrani", scanDate: "2026-04-10", uploadDate: "2026-04-11", status: "En cours", cancer: "EGFR" },
  { id: "WSI011", patient: "Amira Saidi", scanDate: "2026-04-11", uploadDate: "2026-04-12", status: "Urgent", cancer: "BRCA & HRD" },
  { id: "WSI012", patient: "Adnane El Idrissi", scanDate: "2026-04-12", uploadDate: "2026-04-13", status: "Termine", cancer: "EGFR" },
];

const ITEMS_PER_PAGE = 3;

const STATUS_CONFIG = {
  Urgent: {
    key: "urgent",
    label: "Urgent",
    accent: "from-red-500 to-red-600",
    soft: "bg-red-50 text-red-700 ring-red-200",
    dot: "bg-red-500",
    card: "border-red-200/80 bg-white hover:border-red-300",
  },
  "En cours": {
    key: "enCours",
    label: "En cours",
    accent: "from-yellow-400 to-yellow-500",
    soft: "bg-yellow-50 text-yellow-700 ring-yellow-200",
    dot: "bg-yellow-400",
    card: "border-yellow-200/80 bg-white hover:border-yellow-300",
  },
  Termine: {
    key: "termine",
    label: "Termine",
    accent: "from-green-400 to-green-500",
    soft: "bg-green-50 text-green-700 ring-green-200",
    dot: "bg-green-500",
    card: "border-green-200/80 bg-white hover:border-green-300",
  },
};

function formatDate(date) {
  return new Intl.DateTimeFormat("fr-FR", { year: "numeric", month: "short", day: "numeric" }).format(new Date(date));
}

function getStatusConfig(status) {
  return STATUS_CONFIG[status] ?? STATUS_CONFIG["En cours"];
}

export default function ViewerList() {
  const router = useRouter();
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPages, setCurrentPages] = useState({ urgent: 1, enCours: 1, termine: 1 });

  const filteredWsis = useMemo(() => {
    return WSIS_DATA.filter(
      (wsi) =>
        wsi.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
        wsi.patient.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [searchTerm]);

  const groupedAndPaginated = useMemo(() => {
    const statuses = { urgent: [], enCours: [], termine: [] };
    filteredWsis.forEach((wsi) => {
      const key = getStatusConfig(wsi.status).key;
      statuses[key].push(wsi);
    });
    return {
      urgent: { all: statuses.urgent, paginated: statuses.urgent.slice((currentPages.urgent - 1) * ITEMS_PER_PAGE, currentPages.urgent * ITEMS_PER_PAGE), totalPages: Math.ceil(statuses.urgent.length / ITEMS_PER_PAGE) },
      enCours: { all: statuses.enCours, paginated: statuses.enCours.slice((currentPages.enCours - 1) * ITEMS_PER_PAGE, currentPages.enCours * ITEMS_PER_PAGE), totalPages: Math.ceil(statuses.enCours.length / ITEMS_PER_PAGE) },
      termine: { all: statuses.termine, paginated: statuses.termine.slice((currentPages.termine - 1) * ITEMS_PER_PAGE, currentPages.termine * ITEMS_PER_PAGE), totalPages: Math.ceil(statuses.termine.length / ITEMS_PER_PAGE) },
    };
  }, [filteredWsis, currentPages]);

  const stats = useMemo(() => {
    const urgent = WSIS_DATA.filter((item) => item.status === "Urgent").length;
    const enCours = WSIS_DATA.filter((item) => item.status === "En cours").length;
    const termine = WSIS_DATA.filter((item) => item.status === "Termine").length;
    return [
      { label: "Slides suivies", value: WSIS_DATA.length, tone: "from-blue-300 to-blue-400" },
      { label: "Cas urgents", value: urgent, tone: "from-blue-400 to-blue-500" },
      { label: "Analyses en cours", value: enCours, tone: "from-blue-500 to-blue-600" },
      { label: "Analyses terminees", value: termine, tone: "from-blue-600 to-blue-700" },
    ];
  }, []);

  const renderPagination = (sectionKey, totalPages) => {
    if (totalPages <= 1) return null;
    return (
      <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-gray-200 pt-5">
        <button
          onClick={() => setCurrentPages((pages) => ({ ...pages, [sectionKey]: Math.max(1, pages[sectionKey] - 1) }))}
          disabled={currentPages[sectionKey] === 1}
          className="rounded-xl border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-600 transition hover:border-gray-300 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-45"
        >
          Precedent
        </button>
        <div className="flex flex-wrap items-center gap-2">
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
            <button
              key={page}
              onClick={() => setCurrentPages((pages) => ({ ...pages, [sectionKey]: page }))}
              className={`h-10 min-w-10 rounded-xl px-3 text-sm font-semibold transition ${currentPages[sectionKey] === page ? "bg-blue-600 text-white shadow-sm" : "bg-gray-100 text-gray-600 hover:bg-gray-200"}`}
            >
              {page}
            </button>
          ))}
        </div>
        <button
          onClick={() => setCurrentPages((pages) => ({ ...pages, [sectionKey]: Math.min(totalPages, pages[sectionKey] + 1) }))}
          disabled={currentPages[sectionKey] === totalPages}
          className="rounded-xl border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-600 transition hover:border-gray-300 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-45"
        >
          Suivant
        </button>
      </div>
    );
  };

  const renderSection = (title, sectionKey, data, description) => {
    if (data.all.length === 0) return null;
    const config = Object.values(STATUS_CONFIG).find((item) => item.key === sectionKey);
    return (
      <section key={sectionKey} className="rounded-[28px] bg-white p-6" style={{ boxShadow: "var(--shadow)" }}>
        <div className="mb-6 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div>
            <div className="mb-2 flex items-center gap-3">
              <span className={`h-3 w-3 rounded-full ${config.dot}`} />
              <h2 className="text-xl font-semibold" style={{ fontFamily: "var(--font)", color: "var(--text)" }}>
                {title} ({data.all.length})
              </h2>
            </div>
            <p className="text-sm text-gray-500">{description}</p>
          </div>
          <div className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold ring-1 ${config.soft}`}>
            <span>Statut</span>
            <span>{config.label}</span>
          </div>
        </div>
        <div className="grid gap-4 xl:grid-cols-3">
          {data.paginated.map((wsi) => {
            const statusConfig = getStatusConfig(wsi.status);
            return (
              <button
                key={wsi.id}
                type="button"
                onClick={() => router.push(wsi.cancer === "BRCA & HRD" ? "/dashboard/viewer/breastCancerDetection" : `/dashboard/viewer/${wsi.id}`)}
                className={`group rounded-[24px] border p-5 text-left shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-xl ${statusConfig.card}`}
              >
                <div className="mb-5 flex items-start justify-between gap-4">
                  <div>
                    <div className="text-xs font-semibold uppercase tracking-[0.22em] text-gray-400">Whole slide image</div>
                    <h3 className="mt-2 text-xl font-semibold text-gray-900">{wsi.id}</h3>
                  </div>
                  <span className={`inline-flex items-center rounded-full bg-gradient-to-r px-3 py-1 text-xs font-semibold text-white ${statusConfig.accent}`}>
                    {wsi.status}
                  </span>
                </div>
                <div className="space-y-3 text-sm text-gray-600">
                  <div className="flex items-center justify-between gap-4 rounded-2xl bg-gray-50 px-4 py-3">
                    <span className="text-gray-400">Patient</span>
                    <span className="font-medium text-gray-800">{wsi.patient}</span>
                  </div>
                  <div className="flex items-center justify-between gap-4 rounded-2xl bg-gray-50 px-4 py-3">
                    <span className="text-gray-400">Scan</span>
                    <span className="font-medium text-gray-800">{formatDate(wsi.scanDate)}</span>
                  </div>
                  <div className="flex items-center justify-between gap-4 rounded-2xl bg-gray-50 px-4 py-3">
                    <span className="text-gray-400">Upload</span>
                    <span className="font-medium text-gray-800">{formatDate(wsi.uploadDate)}</span>
                  </div>
                  <div className="flex items-center justify-between gap-4 rounded-2xl bg-gray-50 px-4 py-3">
                    <span className="text-gray-400">Type de cancer</span>
                    <span className="font-medium text-gray-800">{wsi.cancer ?? "N/A"}</span>
                  </div>
                </div>
                <div className="mt-5 flex items-center justify-between border-t border-gray-200 pt-4 text-sm">
                  <span className="text-gray-500">Ouvrir le viewer</span>
                </div>
              </button>
            );
          })}
        </div>
        {renderPagination(sectionKey, data.totalPages)}
      </section>
    );
  };

  return (
    <div className="min-h-screen p-6" style={{ backgroundColor: "white" }}>
      <div className="mx-auto max-w-7xl space-y-8">
        <section className="overflow-hidden rounded-[32px] bg-gradient-to-br from-blue-500 via-blue-600 to-blue-700 text-white shadow-[0_30px_80px_rgba(37,99,235,0.25)]">
          <div className="grid gap-8 px-8 py-8 lg:grid-cols-[1.3fr_0.8fr] lg:px-10">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.24em] text-blue-100">
                DataPathology viewer
              </div>
              <h1 className="mt-5 max-w-2xl text-4xl font-black tracking-tight text-white" style={{ fontFamily: "var(--font)" }}>
                Supervisez vos WSI avec une vue plus claire, plus rapide et plus clinique.
              </h1>
              <p className="mt-4 max-w-2xl text-sm leading-6 text-blue-100">
                Retrouvez les cas urgents, les analyses en cours et les slides finalisees depuis une seule interface avant d ouvrir le viewer detaille.
              </p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
              {stats.slice(0, 2).map((stat) => (
                <div key={stat.label} className={`rounded-[24px] bg-gradient-to-br ${stat.tone} p-5 shadow-lg text-white`}>
                  <div className="text-sm opacity-80">{stat.label}</div>
                  <div className="mt-3 text-4xl font-black">{stat.value}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {stats.map((stat) => (
            <div key={stat.label} className="rounded-[24px] bg-gradient-to-br from-blue-500 to-blue-600 p-5 shadow-lg text-white" style={{ boxShadow: "var(--shadow)" }}>
              <div className="text-sm font-medium text-blue-100">{stat.label}</div>
              <div className="mt-3 text-3xl font-bold text-white">{stat.value}</div>
            </div>
          ))}
        </section>

        <section className="rounded-[28px] bg-white p-6" style={{ boxShadow: "var(--shadow)" }}>
          <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <div className="text-xs font-semibold uppercase tracking-[0.24em] text-blue-500">Recherche</div>
              <h2 className="mt-2 text-2xl font-semibold text-gray-900" style={{ fontFamily: "var(--font)" }}>
                Rechercher un slide ou un patient
              </h2>
              <p className="mt-2 text-sm text-gray-500">Filtrez la liste pour retrouver rapidement le dossier a ouvrir.</p>
            </div>
            <div className="w-full lg:max-w-xl">
              <label className="mb-2 block text-sm font-medium text-gray-600">ID WSI ou nom du patient</label>
              <input
                type="text"
                placeholder="Exemple: WSI003 ou Fatima"
                value={searchTerm}
                onChange={(e) => { setSearchTerm(e.target.value); setCurrentPages({ urgent: 1, enCours: 1, termine: 1 }); }}
                className="w-full rounded-2xl border border-gray-200 bg-gray-50 px-4 py-3.5 text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-blue-400 focus:bg-white focus:ring-4 focus:ring-blue-100"
              />
            </div>
          </div>
        </section>

        <div className="space-y-8">
          {renderSection("Priorite immediate", "urgent", groupedAndPaginated.urgent, "Slides avec des resultats urgents a consulter en priorite.")}
          {renderSection("Analyses en traitement", "enCours", groupedAndPaginated.enCours, "slides n'est pas urgents")}
          {renderSection("Analyses finalisees", "termine", groupedAndPaginated.termine, "Resultats disponibles pour revue ou export.")}
        </div>

        {filteredWsis.length === 0 && (
          <section className="rounded-[28px] border border-dashed border-gray-300 bg-white/80 px-6 py-14 text-center shadow-sm">
            <div className="mx-auto max-w-md">
              <h2 className="text-2xl font-semibold" style={{ fontFamily: "var(--font)", color: "var(--text)" }}>Aucun resultat</h2>
              <p className="mt-3 text-sm leading-6 text-gray-500">
              Aucun WSI ne correspond a votre recherche pour &quot;{searchTerm}&quot;. Essayez un autre identifiant ou un autre nom de patient.
              </p>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}

