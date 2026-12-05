"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import {
  LayoutDashboard,
  Users,
  FolderOpen,
  Eye,
  FileText,
  User,
  Globe,
  List,
  Shield,
} from "lucide-react";

const NOTIFICATIONS_DATA = [
  {
    id: "DEM2024-0001",
    type: "demande",
    titre: "Nouvelle demande recue",
    patient: "Ali Moujoud",
    source: "Hopital Central",
    medecin: "Dr. Nadia Jalal",
    examen: "Biopsie gastrique",
    urgence: "Urgent",
    statut: "En cours",
    date: "20/04/2026 a 10h30",
  },
  {
    id: "DEM2024-0002",
    type: "demande",
    titre: "Demande completee",
    patient: "Salma Bennani",
    source: "Clinique Al Amal",
    medecin: "Dr. Imane Saidi",
    examen: "Cytologie urinaire",
    urgence: "Standard",
    statut: "Complete",
    date: "18/04/2026 a 09h10",
  },
  {
    id: "PAR-001",
    type: "partenaire",
    titre: "Nouveau partenaire",
    nom: "Clinique Akdital Casablanca",
    contact: "Dr. Sara El Mansouri",
    telephone: "+212 522 12 34 56",
    email: "contact@akdital-clinique.ma",
    statut: "Actif",
    date: "12/01/2026",
  },
  {
    id: "PAR-002",
    type: "partenaire",
    titre: "Partenaire actif",
    nom: "Laboratoire Atlas Bio",
    contact: "M. Yassine Berrada",
    telephone: "+212 537 98 76 54",
    email: "partenariat@atlasbio.ma",
    statut: "Actif",
    date: "03/02/2026",
  },
];

export default function DashboardLayout({ children }) {
  const router = useRouter();
  const pathname = usePathname();
  const [showNotif, setShowNotif] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const unreadCount = NOTIFICATIONS_DATA.length;

  const headerStyle = { borderColor: "var(--border-main)" };
  const workspaceLabelStyle = { color: "var(--brand-primary)", opacity: 100 };
  const workspaceTextStyle = { color: "var(--text)" };
  const notificationsStyle = {
    backgroundImage: "linear-gradient(90deg, var(--brand-primary), var(--brand-secondary))",
  };
  const profileActiveStyle = {
    borderColor: "rgba(37, 99, 235, 0.38)",
    backgroundColor: "var(--surface-soft)",
    color: "var(--brand-primary)",
  };
  const profileIdleStyle = {
    borderColor: "rgba(37, 99, 235, 0.2)",
    color: "var(--text)",
  };
  const logoutStyle = {
    borderColor: "rgba(37, 99, 235, 0.4)",
    color: "var(--danger)",
    backgroundColor: "white",
  };
  const footerStyle = { borderColor: "var(--border-main)" };
  const footerTextStyle = { color: "var(--text)" };
  const footerLinkStyle = { color: "var(--brand-primary)" };

  const navItems = [
    { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { href: "/dashboard/patients", label: "Patients", icon: Users },
    { href: "/dashboard/cases", label: "Cas", icon: FolderOpen },
    { href: "/dashboard/viewer", label: "Viewer WSI", icon: Eye },
    
    { href: "/dashboard/controle-qualite", label: "Contrôle Qualité", icon: Shield },
    { href: "/dashboard/demandes", label: "Demandes", icon: FileText },
    { href: "/dashboard/personnel", label: "Personnel", icon: User },
    { href: "/dashboard/partenaires", label: "Partenaires", icon: Globe },
    { href: "/dashboard/tracabilite", label: "Logs", icon: List },
  ];

  const isActiveLink = (href) => {
    if (href === "/dashboard") return pathname === href;
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    sessionStorage.clear();
    router.push("/login");
  };

  const handleNotifClick = () => {
    setShowNotif(!showNotif);
  };

  const handleGoToDemandes = () => {
    setShowNotif(false);
    router.push("/dashboard/demandes");
  };

  return (
    <div className="min-h-screen bg-white">

      {/* SIDEBAR */}
      <aside
        onMouseEnter={() => setIsSidebarOpen(true)}
        onMouseLeave={() => setIsSidebarOpen(false)}
        className={`fixed inset-y-0 left-0 z-30 h-screen overflow-y-auto border-r border-blue-400/30 bg-[linear-gradient(180deg,#1e3a8a_0%,#1e40af_50%,#1d4ed8_100%)] text-white shadow-2xl transition-all duration-300 ease-in-out ${
          isSidebarOpen ? "w-72 p-6" : "w-20 p-3"
        }`}
      >
        {/* Logo Area - Adapted to carreau (square/tile) */}
        <div className={`mb-10 flex justify-center transition-opacity duration-300 ${isSidebarOpen ? "opacity-100" : "opacity-0 hidden"}`}>
          <div className="flex flex-col items-center rounded-2xl border border-white/15 bg-white/10 p-6 shadow-lg backdrop-blur " style={{ aspectRatio: '1 / 1', maxWidth: '260px' }}>
            <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-gradient-to-br from-blue-400 to-blue-500 text-xl font-black text-white shadow-md">
              DP
            </div>
            <div className="mt-3 text-center">
              <h1 className="text-sm font-bold tracking-tight text-white leading-tight">
                DataPathology
              </h1>
            </div>
            <div className="mt-2 h-0.5 w-10 rounded-full bg-white/40" />
            <p className="mt-2 text-[10px] text-white/60 uppercase tracking-wider">LIMS</p>
          </div>
        </div>

        {/* Compact Logo for closed state - Carreau format */}
        <div className={`mb-8 flex justify-center transition-opacity duration-300 ${isSidebarOpen ? "opacity-0 hidden" : "opacity-100"}`}>
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-blue-400 to-blue-500 text-lg font-black text-white shadow-lg ring-1 ring-white/30">
            DP
          </div>
        </div>

        {/* Navigation Label */}
        <div className={`mb-4 text-xs font-semibold uppercase tracking-[0.24em] text-white/45 transition-opacity duration-300 ${isSidebarOpen ? "px-3 opacity-100" : "px-0 text-center opacity-0 hidden"}`}>
          Navigation
        </div>

        <nav className="relative z-10 space-y-2">
          {navItems.map((item) => {
            const isActive = isActiveLink(item.href);
            const Icon = item.icon;

            return (
              <Link
                key={item.href}
                href={item.href}
                title={!isSidebarOpen ? item.label : undefined}
                className={`group relative flex items-center overflow-hidden rounded-2xl transition-all duration-200 ${
                  isSidebarOpen ? "px-4 py-3 text-sm font-medium" : "px-0 py-3 justify-center"
                } ${
                  isActive
                    ? "bg-white/15 text-white shadow-lg ring-1 ring-white/20"
                    : "text-white/78 hover:bg-white/10 hover:text-white"
                }`}
              >
                <Icon
                  size={20}
                  className={`shrink-0 transition-transform duration-200 ${isSidebarOpen ? "mr-3" : ""} ${isActive ? "text-blue-300" : ""}`}
                />
                <span
                  className={`relative z-10 whitespace-nowrap transition-all duration-300 ${
                    isSidebarOpen ? "opacity-100 max-w-[200px]" : "opacity-0 max-w-0 overflow-hidden"
                  }`}
                >
                  {item.label}
                </span>
                {isActive && isSidebarOpen && (
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-y-2 left-1 w-1 rounded-full bg-blue-300"
                  />
                )}
                {isActive && !isSidebarOpen && (
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-2 bottom-1 h-0.5 rounded-full bg-blue-300"
                  />
                )}
              </Link>
            );
          })}
        </nav>
      </aside>

      {/* MAIN */}
      <div className={`min-h-screen transition-all duration-300 ease-in-out ${isSidebarOpen ? "pl-72" : "pl-20"}`}>
        <div className="min-w-0 flex min-h-screen flex-col bg-white">

          {/* navbar */}
          <header
            className="flex items-center justify-between gap-4 border-b bg-white/90 px-6 py-4 shadow-sm backdrop-blur"
            style={headerStyle}
          >
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.24em]" style={workspaceLabelStyle}>Workspace</p>
              <p className="text-sm" style={workspaceTextStyle}>Bienvenue dans votre espace LIMS</p>
            </div>
            <div className="flex flex-wrap items-center gap-3">

              {/* NOTIFICATIONS BUTTON */}
              <div className="relative">
                <button
                  onClick={handleNotifClick}
                  className="relative rounded-2xl px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:brightness-95 cursor-pointer"
                  style={notificationsStyle}
                >
                  Notifications
                  {unreadCount > 0 && (
                    <span className="absolute -top-2 -right-2 flex h-5 w-5 items-center justify-center rounded-full bg-blue-400 text-xs font-bold text-white shadow-md ring-2 ring-white">
                      {unreadCount}
                    </span>
                  )}
                </button>

                {/* NOTIFICATIONS MODAL */}
                {showNotif && (
                  <div className="absolute right-0 top-full z-50 mt-2 w-[420px] rounded-xl border border-gray-300 bg-white shadow-xl">
                    <div className="flex items-center justify-between border-b border-gray-200 px-4 py-3">
                      <h3 className="font-semibold text-gray-800">Notifications</h3>
                      <button
                        onClick={() => setShowNotif(false)}
                        className="text-xl text-gray-400 hover:text-gray-600"
                      >
                        x
                      </button>
                    </div>

                    <div className="max-h-[420px] overflow-y-auto">
                      {NOTIFICATIONS_DATA.map((notif) => (
                        <div
                          key={notif.id}
                          className="border-b border-gray-100 px-4 py-3 last:border-0 hover:bg-gray-50"
                        >
                          {notif.type === "demande" ? (
                            <div>
                              <div className="flex items-start justify-between">
                                <div className="flex items-center gap-2">
                                  <span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-semibold ${
                                  notif.urgence === "Urgent" ? "bg-blue-100 text-blue-700" :
                                    notif.urgence === "Tres urgent" ? "bg-blue-200 text-blue-800" :
                                    "bg-gray-100 text-gray-600"
                                  }`}>
                                    {notif.urgence}
                                  </span>
                                  <span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-semibold ${
                                    notif.statut === "En cours" ? "bg-amber-50 text-amber-700" :
                                    notif.statut === "Complete" ? "bg-emerald-50 text-emerald-700" :
                                    "bg-gray-100 text-gray-600"
                                  }`}>
                                    {notif.statut}
                                  </span>
                                </div>
                                <span className="text-xs text-gray-400">{notif.date}</span>
                              </div>
                              <p className="mt-1 text-sm font-semibold text-gray-800">{notif.titre}</p>
                              <div className="mt-1 space-y-0.5 text-xs text-gray-500">
                                <p><span className="font-medium text-gray-600">Patient:</span> {notif.patient}</p>
                                <p><span className="font-medium text-gray-600">Examen:</span> {notif.examen}</p>
                                <p><span className="font-medium text-gray-600">Medecin:</span> {notif.medecin}</p>
                                <p><span className="font-medium text-gray-600">Source:</span> {notif.source}</p>
                              </div>
                            </div>
                          ) : (
                            <div>
                              <div className="flex items-start justify-between">
                                <span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-semibold ${
                                  notif.statut === "Actif" ? "bg-emerald-50 text-emerald-700" : "bg-gray-100 text-gray-600"
                                }`}>
                                  {notif.statut}
                                </span>
                                <span className="text-xs text-gray-400">{notif.date}</span>
                              </div>
                              <p className="mt-1 text-sm font-semibold text-gray-800">{notif.titre}</p>
                              <div className="mt-1 space-y-0.5 text-xs text-gray-500">
                                <p><span className="font-medium text-gray-600">Partenaire:</span> {notif.nom}</p>
                                <p><span className="font-medium text-gray-600">Contact:</span> {notif.contact}</p>
                                <p><span className="font-medium text-gray-600">Tel:</span> {notif.telephone}</p>
                              </div>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>

                    <div className="border-t border-gray-200 px-4 py-3">
                      <button
                        onClick={handleGoToDemandes}
                        className="w-full rounded-lg bg-blue-600 py-2 text-sm font-semibold text-white transition hover:bg-blue-700"
                      >
                        Aller aux demandes
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* PROFILE LINK */}
              <Link
                href="/dashboard/profile"
                className={`rounded-2xl border px-4 py-2 text-sm font-medium transition cursor-pointer ${
                  isActiveLink("/dashboard/profile")
                    ? "bg-white shadow-sm"
                    : "bg-white"
                }`}
                style={isActiveLink("/dashboard/profile") ? profileActiveStyle : profileIdleStyle}
              >
                Profile
              </Link>

              {/* LOGOUT BUTTON */}
              <button
                onClick={handleLogout}
                className="rounded-2xl border px-4 py-2 text-sm font-medium transition hover:bg-[color:var(--danger-soft)] cursor-pointer"
                style={logoutStyle}
              >
                Deconnexion
              </button>
            </div>
          </header>

          {/* PAGE CONTENT */}
          <main className="p-2 flex-1 ">
            {children}
          </main>

          {/* FOOTER */}
          <footer className="border-t bg-white px-6 py-6" style={footerStyle}>
            <div className="mx-auto flex flex-col gap-4 md:flex-row md:items-center md:justify-between ">
              <p className="text-sm" style={footerTextStyle}>© 2026 DataPathology. Tous droits réservés.</p>
              <div className="flex flex-wrap items-center gap-4 text-sm">
                <a href="#" className="transition hover:text-[color:var(--brand-primary-strong)]" style={footerLinkStyle}>Confidentialite</a>
                <a href="#" className="transition hover:text-[color:var(--brand-primary-strong)]" style={footerLinkStyle}>Conditions</a>
                <a href="#" className="transition hover:text-[color:var(--brand-primary-strong)]" style={footerLinkStyle}>Support</a>
              </div>
            </div>
          </footer>
        </div>
      </div>

      {/* CLICK OUTSIDE TO CLOSE */}
      {showNotif && (
        <div
          className="fixed inset-0 z-40"
          onClick={() => setShowNotif(false)}
        />
      )}
    </div>
  );
}

