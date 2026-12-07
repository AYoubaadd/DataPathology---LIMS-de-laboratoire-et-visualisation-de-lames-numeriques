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
  Menu,
  X,
  Bell,
  LogOut,
  UserRound,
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
  const workspaceLabelStyle = { color: "var(--brand-primary)", opacity: 1 };
  const workspaceTextStyle = { color: "var(--text)" };
  const notificationsStyle = {
    backgroundColor: "var(--brand-primary)",
  };
  const profileActiveStyle = {
    borderColor: "var(--border-main)",
    backgroundColor: "var(--surface-soft)",
    color: "var(--brand-primary)",
  };
  const profileIdleStyle = {
    borderColor: "var(--border-main)",
    color: "var(--text)",
  };
  const logoutStyle = {
    borderColor: "var(--border-main)",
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
    <div className="min-h-screen bg-[color:var(--bg)]">

      {/* SIDEBAR */}
      <aside
        onMouseEnter={() => setIsSidebarOpen(true)}
        onMouseLeave={() => setIsSidebarOpen(false)}
        className={`fixed inset-y-0 left-0 z-30 h-screen overflow-y-auto border-r border-[color:var(--border-main)] bg-white text-[color:var(--text2)] transition-all duration-200 ease-in-out ${
          isSidebarOpen ? "w-64 p-4 md:w-64" : "w-16 p-2"
        }`}
      >
        <div className={`mb-8 flex items-center gap-3 px-2 py-2 transition-opacity duration-200 ${isSidebarOpen ? "opacity-100" : "hidden opacity-0"}`}>
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-sm font-bold text-blue-700">
              DP
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold tracking-tight text-[color:var(--text)]">DataPathology</p>
            <p className="mt-0.5 text-xs text-[color:var(--text3)]">Espace laboratoire</p>
          </div>
        </div>

        <div className={`mb-8 flex justify-center transition-opacity duration-200 ${isSidebarOpen ? "hidden opacity-0" : "opacity-100"}`}>
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50 text-sm font-bold text-blue-700">
            DP
          </div>
        </div>

        <div className={`mb-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-[color:var(--text4)] transition-opacity duration-200 ${isSidebarOpen ? "px-2 opacity-100" : "hidden opacity-0"}`}>
          Navigation
        </div>

        <nav className="relative z-10 space-y-1">
          {navItems.map((item) => {
            const isActive = isActiveLink(item.href);
            const Icon = item.icon;

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => {
                  if (window.innerWidth < 768) setIsSidebarOpen(false);
                }}
                title={!isSidebarOpen ? item.label : undefined}
                className={`group relative flex items-center overflow-hidden rounded-lg transition-colors duration-150 ${
                  isSidebarOpen ? "px-3 py-2.5 text-sm font-medium" : "justify-center px-0 py-2.5"
                } ${
                  isActive
                    ? "bg-blue-50 text-blue-700"
                    : "text-[color:var(--text2)] hover:bg-[color:var(--surface-soft)] hover:text-[color:var(--text)]"
                }`}
              >
                <Icon
                  size={20}
                  className={`shrink-0 transition-colors duration-150 ${isSidebarOpen ? "mr-3" : ""} ${isActive ? "text-blue-700" : "text-[color:var(--text3)]"}`}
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
                    className="pointer-events-none absolute inset-y-2 left-0 w-0.5 rounded-full bg-blue-600"
                  />
                )}
                {isActive && !isSidebarOpen && (
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-3 bottom-1 h-0.5 rounded-full bg-blue-600"
                  />
                )}
              </Link>
            );
          })}
        </nav>
      </aside>

      {isSidebarOpen && (
        <button
          type="button"
          className="fixed inset-0 z-20 bg-slate-950/20 md:hidden"
          onClick={() => setIsSidebarOpen(false)}
          aria-label="Fermer le menu"
        />
      )}

      {/* MAIN */}
      <div className={`min-h-screen pl-16 transition-all duration-200 ease-in-out ${isSidebarOpen ? "md:pl-64" : "md:pl-16"}`}>
        <div className="flex min-h-screen min-w-0 flex-col">

          {/* navbar */}
          <header
            className="sticky top-0 z-20 flex items-center justify-between gap-3 border-b bg-white px-4 py-3 md:px-8"
            style={headerStyle}
          >
            <button
              type="button"
              onClick={() => setIsSidebarOpen((open) => !open)}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[color:var(--border-main)] text-[color:var(--text2)] hover:bg-[color:var(--surface-soft)] md:hidden"
              aria-label={isSidebarOpen ? "Fermer le menu" : "Ouvrir le menu"}
              aria-expanded={isSidebarOpen}
            >
              {isSidebarOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
            <div className="min-w-0">
              <p className="hidden text-[11px] font-semibold uppercase tracking-[0.16em] md:block" style={workspaceLabelStyle}>DataPathology</p>
              <p className="truncate text-sm font-medium" style={workspaceTextStyle}>Espace laboratoire</p>
            </div>
            <div className="ml-auto flex shrink-0 items-center gap-2 md:gap-3">

              {/* NOTIFICATIONS BUTTON */}
              <div className="relative">
                <button
                  onClick={handleNotifClick}
                  className="relative inline-flex items-center gap-2 rounded-lg px-2.5 py-2 text-xs font-semibold text-white transition hover:bg-blue-700 sm:px-3 md:px-4 md:text-sm"
                  style={notificationsStyle}
                >
                  <Bell size={16} aria-hidden="true" />
                  <span className="hidden sm:inline">Notifications</span>
                  {unreadCount > 0 && (
                    <span className="absolute -right-1.5 -top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-rose-600 text-xs font-bold text-white ring-2 ring-white">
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
                className={`flex items-center gap-2 rounded-lg border px-2.5 py-2 text-xs font-medium transition sm:px-3 md:px-4 md:text-sm ${
                  isActiveLink("/dashboard/profile")
                    ? "bg-white shadow-sm"
                    : "bg-white"
                }`}
                style={isActiveLink("/dashboard/profile") ? profileActiveStyle : profileIdleStyle}
              >
                <UserRound size={15} aria-hidden="true" />
                <span className="hidden sm:inline">Profil</span>
              </Link>

              {/* LOGOUT BUTTON */}
              <button
                onClick={handleLogout}
                className="flex items-center gap-2 rounded-lg border px-2.5 py-2 text-xs font-medium transition hover:bg-[color:var(--danger-soft)] sm:px-3 md:px-4 md:text-sm"
                style={logoutStyle}
              >
                <LogOut size={15} aria-hidden="true" />
                <span className="hidden sm:inline">Déconnexion</span>
              </button>
            </div>
          </header>

          {/* PAGE CONTENT */}
          <main className="flex-1 p-4 md:p-8">
            {children}
          </main>

          {/* FOOTER */}
          <footer className="border-t bg-white px-4 py-5 md:px-8" style={footerStyle}>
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

