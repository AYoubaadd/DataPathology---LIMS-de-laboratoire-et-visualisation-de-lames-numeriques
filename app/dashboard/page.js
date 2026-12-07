"use client";
import { useState, useEffect } from "react";
import Link from "next/link";

export default function Dashboard() {
    const [currentTime, setCurrentTime] = useState("--:--");
    const [currentDate, setCurrentDate] = useState("--/--/----");

    useEffect(() => {
        setCurrentTime(new Date().toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" }));
        setCurrentDate(new Date().toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" }));

        const timer = setInterval(() => {
            setCurrentTime(new Date().toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" }));
            setCurrentDate(new Date().toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" }));
        }, 1000);

        return () => clearInterval(timer);
    }, []);

    // Donnees simulees pour le dashboard - Palette unifiee bleue
    const stats = [
        {
            title: "Patients",
            value: "137",
            change: "+12%",
            changeType: "positive",
            icon: (
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
            ),
        },
        {
            title: "Cas actifs",
            value: "41",
            change: "+5%",
            changeType: "positive",
            icon: (
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
            ),
        },
        {
            title: "Analyses en cours",
            value: "25",
            change: "-2%",
            changeType: "negative",
            icon: (
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
                </svg>
            ),
        },
        {
            title: "Rapports générés",
            value: "89",
            change: "+18%",
            changeType: "positive",
            icon: (
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
            ),
        }
    ];

    const quickActions = [
        {
            title: "Nouveau patient",
            description: "Ajouter un patient",
            icon: (
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
                </svg>
            ),
            href: "/dashboard/patients",
        },
        {
            title: "Nouveau cas",
            description: "Créer un cas médical",
            icon: (
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                </svg>
            ),
            href: "/dashboard/cases",
        },
        {
            title: "Voir les rapports",
            description: "Consulter les analyses",
            icon: (
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                </svg>
            ),
            href: "/dashboard/viewer",
        },
        {
            title: "Historique",
            description: "Voir les journaux système",
            icon: (
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
            ),
            href: "/dashboard/tracabilite",
        }
    ];

    const recentActivities = [
        { time: "10:30", action: "Nouveau patient ajouté", user: "Dr. Ahmed", type: "patient" },
        { time: "09:45", action: "Rapport généré", user: "Dr. Leila", type: "report" },
        { time: "09:15", action: "Cas mis à jour", user: "Dr. Karim", type: "case" },
        { time: "08:30", action: "Analyse terminée", user: "Dr. Salma", type: "analysis" },
        { time: "08:00", action: "Système démarré", user: "Admin", type: "system" }
    ];

    const getActivityIcon = (type) => {
        const icons = {
            patient: (
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
            ),
            report: (
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
            ),
            case: (
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
            ),
            analysis: (
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
                </svg>
            ),
            system: (
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.3-3.05 2.5-5.317 5.675-5.317 3.174 0 5.375 2.267 5.375 5.317 0 2.9-2.2 5.175-5.375 5.175H15.325m-5 0a2 2 0 012 2v1a2 2 0 01-2 2H8.325a2 2 0 01-2-2v-1a2 2 0 012-2m5 0v.5a2 2 0 01-2 2H8.325a2 2 0 01-2-2v-.5" />
                </svg>
            )
        };
        return icons[type] || icons.system;
    };

    const getActivityColors = (type) => {
        // Unified lighter blue tints for all activities
        const colors = {
            patient: "bg-blue-100 text-blue-600",
            report: "bg-blue-100 text-blue-600",
            case: "bg-blue-50 text-blue-500",
            analysis: "bg-blue-50 text-blue-500",
            system: "bg-gray-100 text-gray-500"
        };
        return colors[type] || colors.system;
    };

    return (
        <div className="mx-auto max-w-7xl space-y-6">
            <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.16em] text-blue-700">Vue d&apos;ensemble</p>
                    <h1 className="mt-2 text-3xl font-semibold tracking-tight text-[color:var(--text)]">Tableau de bord</h1>
                    <p className="mt-1 text-sm text-[color:var(--text3)]">Activité du laboratoire et accès rapides</p>
                </div>
                <div className="flex items-center justify-between gap-4 sm:justify-end">
                    <span className="rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-medium text-amber-800">Données de démonstration</span>
                    <div className="text-right">
                        <div className="text-xs text-[color:var(--text3)]">{currentDate}</div>
                        <div className="mt-0.5 font-mono text-sm font-medium text-[color:var(--text)]">{currentTime}</div>
                    </div>
                </div>
            </header>

            <section className="rounded-xl border border-[color:var(--border-main)] bg-white p-6 md:p-8">
                <div className="max-w-2xl">
                    <p className="text-sm font-medium text-blue-700">Espace laboratoire</p>
                    <h2 className="mt-2 text-2xl font-semibold tracking-tight text-[color:var(--text)]">Bienvenue, Dr. Ahmed</h2>
                    <p className="mt-2 text-sm leading-6 text-[color:var(--text3)]">Retrouvez en un coup d&apos;œil les dossiers, les analyses et les activités récentes de votre espace.</p>
                </div>
            </section>

            <section aria-label="Indicateurs clés" className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {stats.map((stat) => (
                    <div key={stat.title} className="rounded-xl border border-[color:var(--border-main)] bg-white p-5">
                        <div className="flex items-start justify-between gap-3">
                            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50 text-blue-700">
                                {stat.icon}
                            </div>
                            <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${stat.changeType === "positive" ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-600"}`}>
                                {stat.change}
                            </span>
                        </div>
                        <p className="mt-5 text-sm text-[color:var(--text3)]">{stat.title}</p>
                        <p className="mt-1 text-3xl font-semibold tracking-tight text-[color:var(--text)]">{stat.value}</p>
                    </div>
                ))}
            </section>

            <div className="grid grid-cols-1 gap-6 xl:grid-cols-[1.6fr_1fr]">
                <div className="space-y-6">
                    <section className="rounded-xl border border-[color:var(--border-main)] bg-white p-5 md:p-6">
                        <div className="mb-5">
                            <h3 className="text-lg font-semibold text-[color:var(--text)]">Actions rapides</h3>
                            <p className="mt-1 text-sm text-[color:var(--text3)]">Accédez directement aux principaux modules</p>
                        </div>
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                            {quickActions.map((action) => (
                                <Link
                                    key={action.href}
                                    href={action.href}
                                    className="group flex items-center gap-3 rounded-lg border border-[color:var(--border-main)] p-4 transition-colors hover:border-blue-200 hover:bg-blue-50/50"
                                >
                                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-700">{action.icon}</span>
                                    <span className="min-w-0">
                                        <span className="block text-sm font-semibold text-[color:var(--text)]">{action.title}</span>
                                        <span className="mt-0.5 block text-xs text-[color:var(--text3)]">{action.description}</span>
                                    </span>
                                    <span aria-hidden="true" className="ml-auto text-[color:var(--text4)] transition-transform group-hover:translate-x-0.5 group-hover:text-blue-700">→</span>
                                </Link>
                            ))}
                        </div>
                    </section>

                    <section className="rounded-xl border border-[color:var(--border-main)] bg-white p-5 md:p-6">
                        <div className="mb-5 flex items-center justify-between gap-3">
                            <div>
                                <h3 className="text-lg font-semibold text-[color:var(--text)]">État du système</h3>
                                <p className="mt-1 text-sm text-[color:var(--text3)]">Informations de démonstration</p>
                            </div>
                            <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">Statique</span>
                        </div>
                        <div className="divide-y divide-[color:var(--border-main)]">
                            {[
                                ["Serveur de base de données", "Opérationnel", "bg-emerald-500", "text-emerald-700"],
                                ["Service d'analyse", "Opérationnel", "bg-emerald-500", "text-emerald-700"],
                                ["Stockage WSI", "Maintenance", "bg-amber-500", "text-amber-700"],
                                ["Sauvegarde automatique", "Active", "bg-emerald-500", "text-emerald-700"],
                            ].map(([label, status, dot, color]) => (
                                <div key={label} className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
                                    <span className="text-sm text-[color:var(--text2)]">{label}</span>
                                    <span className={`flex shrink-0 items-center gap-2 text-xs font-medium ${color}`}>
                                        <span className={`h-2 w-2 rounded-full ${dot}`} />
                                        {status}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </section>
                </div>

                <section className="rounded-xl border border-[color:var(--border-main)] bg-white p-5 md:p-6">
                    <div className="mb-5">
                        <h3 className="text-lg font-semibold text-[color:var(--text)]">Activités récentes</h3>
                        <p className="mt-1 text-sm text-[color:var(--text3)]">Dernières actions enregistrées</p>
                    </div>
                    <div className="space-y-4">
                        {recentActivities.map((activity, index) => (
                            <div key={`${activity.time}-${index}`} className="flex items-start gap-3">
                                <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${getActivityColors(activity.type)}`}>
                                    {getActivityIcon(activity.type)}
                                </div>
                                <div className="min-w-0 flex-1 border-b border-[color:var(--border-main)] pb-4 last:border-0 last:pb-0">
                                    <p className="text-sm font-medium text-[color:var(--text)]">{activity.action}</p>
                                    <p className="mt-1 text-xs text-[color:var(--text3)]">{activity.user} <span aria-hidden="true">·</span> {activity.time}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                    <div className="mt-5 border-t border-[color:var(--border-main)] pt-4">
                        <Link href="/dashboard/tracabilite" className="text-sm font-medium text-blue-700 hover:text-blue-800">
                            Voir tout l&apos;historique <span aria-hidden="true">→</span>
                        </Link>
                    </div>
                </section>
            </div>
        </div>
    );
}

