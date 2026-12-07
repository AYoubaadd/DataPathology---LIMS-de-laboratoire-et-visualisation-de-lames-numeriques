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
    soft: "bg-red-50 text-red-700 ring-red-200",
    dot: "bg-red-500",
    card: "border-red-200 bg-white hover:border-red-300",
  },
  "En cours": {
    key: "enCours",
    label: "En cours",
    soft: "bg-yellow-50 text-yellow-700 ring-yellow-200",
    dot: "bg-yellow-400",
    card: "border-amber-200 bg-white hover:border-amber-300",
  },
  Termine: {
    key: "termine",
    label: "Terminé",
    soft: "bg-green-50 text-green-700 ring-green-200",
    dot: "bg-green-500",
    card: "border-emerald-200 bg-white hover:border-emerald-300",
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
      { label: "Slides suivies", value: WSIS_DATA.length },
      { label: "Cas urgents", value: urgent },
      { label: "Analyses en cours", value: enCours },
      { label: "Analyses terminées", value: termine },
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
          Précédent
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
      <section key={sectionKey} className="rounded-xl border border-[color:var(--border-main)] bg-white p-5 md:p-6">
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
                className={`group rounded-xl border p-5 text-left shadow-sm transition-colors duration-150 hover:shadow-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-600 ${statusConfig.card}`}
              >
                <div className="mb-5 flex items-start justify-between gap-4">
                  <div>
                    <div className="text-xs font-semibold uppercase tracking-[0.22em] text-gray-400">Whole slide image</div>
                    <h3 className="mt-2 font-mono text-lg font-semibold text-[color:var(--text)]">{wsi.id}</h3>
                  </div>
                    <span className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-medium ring-1 ring-inset ${statusConfig.soft}`}>
                    {statusConfig.label}
                  </span>
                </div>
                  <div className="space-y-2 text-sm text-[color:var(--text2)]">
                    <div className="flex items-center justify-between gap-4 rounded-lg bg-slate-50 px-3 py-2.5">
                    <span className="text-gray-400">Patient</span>
                    <span className="font-medium text-gray-800">{wsi.patient}</span>
                  </div>
                  <div className="flex items-center justify-between gap-4 rounded-lg bg-slate-50 px-3 py-2.5">
                    <span className="text-gray-400">Numérisation</span>
                    <span className="font-medium text-gray-800">{formatDate(wsi.scanDate)}</span>
                  </div>
                  <div className="flex items-center justify-between gap-4 rounded-lg bg-slate-50 px-3 py-2.5">
                    <span className="text-gray-400">Dépôt</span>
                    <span className="font-medium text-gray-800">{formatDate(wsi.uploadDate)}</span>
                  </div>
                  <div className="flex items-center justify-between gap-4 rounded-lg bg-slate-50 px-3 py-2.5">
                    <span className="text-gray-400">Type de cancer</span>
                    <span className="font-medium text-gray-800">{wsi.cancer ?? "N/A"}</span>
                  </div>
                </div>
                <div className="mt-4 flex items-center justify-between border-t border-gray-200 pt-3 text-sm">
                  <span className="text-gray-500">Ouvrir le visualiseur <span aria-hidden="true">→</span></span>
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
    <div className="mx-auto max-w-7xl space-y-6">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-blue-700">Pathologie numérique</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-[color:var(--text)]">Viewer WSI</h1>
          <p className="mt-1 text-sm text-[color:var(--text3)]">Suivez les lames et ouvrez leur espace de visualisation.</p>
        </div>
        <span className="w-fit rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-medium text-amber-800">Données de démonstration</span>
      </header>

      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <div key={stat.label} className="rounded-xl border border-[color:var(--border-main)] bg-white px-5 py-4">
            <div className="text-sm text-[color:var(--text3)]">{stat.label}</div>
            <div className="mt-2 text-2xl font-semibold text-[color:var(--text)]">{stat.value}</div>
          </div>
        ))}
      </section>

      <section className="rounded-xl border border-[color:var(--border-main)] bg-white p-5 md:p-6">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <div className="text-xs font-semibold uppercase tracking-[0.16em] text-blue-700">Recherche</div>
            <h2 className="mt-2 text-xl font-semibold text-[color:var(--text)]" style={{ fontFamily: "var(--font)" }}>
              Retrouver une lame
            </h2>
            <p className="mt-1 text-sm text-[color:var(--text3)]">Recherchez par identifiant WSI ou nom du patient.</p>
          </div>
          <div className="w-full lg:max-w-xl">
            <label className="mb-2 block text-sm font-medium text-[color:var(--text2)]">Identifiant WSI ou patient</label>
            <input
              type="text"
              placeholder="Ex. WSI003 ou Fatima"
              value={searchTerm}
              onChange={(e) => { setSearchTerm(e.target.value); setCurrentPages({ urgent: 1, enCours: 1, termine: 1 }); }}
              className="w-full rounded-lg border border-[color:var(--border-main)] bg-white px-4 py-3 text-[color:var(--text)] outline-none transition placeholder:text-gray-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
            />
          </div>
        </div>
        </section>

        <div className="space-y-8">
          {renderSection("Priorité immédiate", "urgent", groupedAndPaginated.urgent, "Lames signalées comme urgentes dans les données de démonstration.")}
          {renderSection("Analyses en cours", "enCours", groupedAndPaginated.enCours, "Lames dont l’analyse est indiquée comme en cours.")}
          {renderSection("Analyses terminées", "termine", groupedAndPaginated.termine, "Lames marquées comme terminées dans les données de démonstration.")}
        </div>

        {filteredWsis.length === 0 && (
          <section className="rounded-[28px] border border-dashed border-gray-300 bg-white/80 px-6 py-14 text-center shadow-sm">
            <div className="mx-auto max-w-md">
              <h2 className="text-2xl font-semibold" style={{ fontFamily: "var(--font)", color: "var(--text)" }}>Aucun résultat</h2>
              <p className="mt-3 text-sm leading-6 text-gray-500">
              Aucune lame ne correspond à votre recherche pour &quot;{searchTerm}&quot;. Essayez un autre identifiant ou nom de patient.
              </p>
            </div>
          </section>
        )}
    </div>
  );
}

