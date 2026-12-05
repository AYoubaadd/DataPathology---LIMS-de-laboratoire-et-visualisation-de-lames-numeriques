"use client";
import { useState, useEffect } from "react";
import Link from "next/link";

export default function Dashboard() {
    const [currentTime, setCurrentTime] = useState("--:--");
    const [currentDate, setCurrentDate] = useState("--/--/----");

    useEffect(() => {
        setCurrentTime(new Date().toLocaleTimeString());
        setCurrentDate(new Date().toLocaleDateString());

        const timer = setInterval(() => {
            setCurrentTime(new Date().toLocaleTimeString());
            setCurrentDate(new Date().toLocaleDateString());
        }, 1000);

        return () => clearInterval(timer);
    }, []);

    // Donnees simulees pour le dashboard - Palette unifiee bleue
    const stats = [
        {
            title: "Total Patients",
            value: "137",
            change: "+12%",
            changeType: "positive",
            icon: (
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
            ),
            gradient: "from-blue-400 to-blue-500"
        },
        {
            title: "Cas Actifs",
            value: "41",
            change: "+5%",
            changeType: "positive",
            icon: (
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
            ),
            gradient: "from-blue-500 to-blue-600"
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
            gradient: "from-blue-300 to-blue-400"
        },
        {
            title: "Rapports generees",
            value: "89",
            change: "+18%",
            changeType: "positive",
            icon: (
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
            ),
            gradient: "from-blue-300 to-blue-400"
        }
    ];

    const quickActions = [
        {
            title: "Nouveau Patient",
            description: "Ajouter un patient",
            icon: (
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
                </svg>
            ),
            href: "/dashboard/patients",
            color: "from-blue-400 to-blue-500 hover:from-blue-500 hover:to-blue-600"
        },
        {
            title: "Nouveau Cas",
            description: "Creer un cas medical",
            icon: (
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                </svg>
            ),
            href: "/dashboard/cases",
            color: "from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700"
        },
        {
            title: "Voir Rapports",
            description: "Consulter les analyses",
            icon: (
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                </svg>
            ),
            href: "/dashboard/viewer",
            color: "from-blue-300 to-blue-400 hover:from-blue-400 hover:to-blue-500"
        },
        {
            title: "Historique",
            description: "Voir les logs systeme",
            icon: (
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
            ),
            href: "/dashboard/tracabilite",
            color: "from-gray-400 to-gray-500 hover:from-gray-500 hover:to-gray-600"
        }
    ];

    const recentActivities = [
        { time: "10:30", action: "Nouveau patient ajoute", user: "Dr. Ahmed", type: "patient" },
        { time: "09:45", action: "Rapport genere", user: "Dr. Leila", type: "report" },
        { time: "09:15", action: "Cas mis a jour", user: "Dr. Karim", type: "case" },
        { time: "08:30", action: "Analyse terminee", user: "Dr. Salma", type: "analysis" },
        { time: "08:00", action: "Systeme demarre", user: "Admin", type: "system" }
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
        <div className="min-h-screen" style={{ backgroundColor: "white" }}>
            {/* HEADER */}
            <div className="rounded-2xl" style={{ backgroundColor: "var(--bg)" }}>
                <div className="max-w-7xl mx-auto px-6 py-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <h1 className="text-3xl font-bold" style={{ fontFamily: "var(--font)", color: "var(--text)" }}>
                                Dashboard LIMS
                            </h1>
                            <p className="mt-1" style={{ color: "var(--text3)" }}>Systeme de Gestion Medicale</p>
                        </div>
                        <div className="text-right">
                            <div className="text-sm" style={{ color: "var(--text3)" }}>{currentDate}</div>
                            <div className="text-lg font-semibold" style={{ color: "var(--text)" }}>{currentTime}</div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-6 py-8">
                {/* WELCOME SECTION - Unified blue */}
                <div className="bg-gradient-to-r from-blue-400 to-blue-500 rounded-2xl p-8 mb-8 text-white shadow-lg">
                    <div className="flex items-center justify-between">
                        <div>
                            <h2 className="text-2xl font-bold mb-2" style={{ fontFamily: "var(--font)" }}>Bienvenue, Dr. Ahmed</h2>
                            <p className="text-blue-100">Voici un apercu de votre activite medicale aujourd'hui</p>
                        </div>
                        <div className="text-8xl opacity-15">&#127973;</div>
                    </div>
                </div>

                {/* STATS CARDS - Unified lighter blue gradients */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                    {stats.map((stat, index) => (
                        <div
                            key={index}
                            className={`rounded-2xl p-6 text-white shadow-lg transition-transform hover:scale-105 bg-gradient-to-r ${stat.gradient}`}
                            style={{ boxShadow: "var(--shadow)" }}
                        >
                            <div className="flex items-center justify-between mb-4">
                                <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
                                    {stat.icon}
                                </div>
                                <span className={`text-sm font-medium px-2 py-1 rounded-full ${
                                    stat.changeType === 'positive'
                                        ? 'bg-blue-50 text-blue-700'
                                        : 'bg-blue-100 text-blue-700'
                                }`}>
                                    {stat.change}
                                </span>
                            </div>
                            <div>
                                <p className="text-blue-50 text-sm font-medium">{stat.title}</p>
                                <p className="text-3xl font-bold mt-1">{stat.value}</p>
                            </div>
                        </div>
                    ))}
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* QUICK ACTIONS - Unified blue */}
                    <div className="lg:col-span-2">
                        <div className="rounded-2xl p-6" style={{ backgroundColor: "var(--bg)", boxShadow: "var(--shadow)" }}>
                            <h3 className="text-xl font-bold mb-6" style={{ fontFamily: "var(--font)", color: "var(--text)" }}>Actions Rapides</h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {quickActions.map((action, index) => (
                                    <Link
                                        key={index}
                                        href={action.href}
                                        className={`bg-gradient-to-r ${action.color} text-white rounded-xl p-4 transition-all hover:shadow-lg flex items-center space-x-3`}
                                    >
                                        <span className="text-2xl">{action.icon}</span>
                                        <div>
                                            <h4 className="font-semibold">{action.title}</h4>
                                            <p className="text-sm opacity-90">{action.description}</p>
                                        </div>
                                    </Link>
                                ))}
                            </div>
                        </div>

                        {/* SYSTEM STATUS */}
                        <div className="rounded-2xl p-6 mt-6" style={{ backgroundColor: "var(--bg)", boxShadow: "var(--shadow)" }}>
                            <h3 className="text-xl font-bold mb-6" style={{ fontFamily: "var(--font)", color: "var(--text)" }}>Etat du Systeme</h3>
                            <div className="space-y-4">
                                <div className="flex items-center justify-between">
                                    <span className="text-gray-700">Serveur de base de donnees</span>
                                    <span className="flex items-center text-emerald-600">
                                        <span className="w-2 h-2 bg-emerald-500 rounded-full mr-2 animate-pulse"></span>
                                        Operationnel
                                    </span>
                                </div>
                                <div className="flex items-center justify-between">
                                    <span className="text-gray-700">Service d'analyse</span>
                                    <span className="flex items-center text-emerald-600">
                                        <span className="w-2 h-2 bg-emerald-500 rounded-full mr-2 animate-pulse"></span>
                                        Operationnel
                                    </span>
                                </div>
                                <div className="flex items-center justify-between">
                                    <span className="text-gray-700">Stockage WSI</span>
                                    <span className="flex items-center text-amber-600">
                                        <span className="w-2 h-2 bg-amber-500 rounded-full mr-2 animate-pulse"></span>
                                        Maintenance
                                    </span>
                                </div>
                                <div className="flex items-center justify-between">
                                    <span className="text-gray-700">Sauvegarde automatique</span>
                                    <span className="flex items-center text-emerald-600">
                                        <span className="w-2 h-2 bg-emerald-500 rounded-full mr-2 animate-pulse"></span>
                                        Active
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* RECENT ACTIVITIES - Unified lighter tints */}
                    <div className="rounded-2xl p-6" style={{ backgroundColor: "var(--bg)", boxShadow: "var(--shadow)" }}>
                        <h3 className="text-xl font-bold mb-6" style={{ fontFamily: "var(--font)", color: "var(--text)" }}>Activites Recentes</h3>
                        <div className="space-y-4">
                            {recentActivities.map((activity, index) => (
                                <div key={index} className="flex items-start space-x-3 pb-4 border-b border-gray-100 last:border-b-0 last:pb-0">
                                    <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${getActivityColors(activity.type)}`}>
                                        {getActivityIcon(activity.type)}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <p className="text-sm font-medium" style={{ color: "var(--text)" }}>{activity.action}</p>
                                        <p className="text-xs" style={{ color: "var(--text3)" }}>{activity.user} &bull; {activity.time}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                        <div className="mt-4 pt-4 border-t border-gray-100">
                            <Link
                                href="/dashboard/tracabilite"
                                className="text-blue-600 hover:text-blue-700 text-sm font-medium"
                            >
                                Voir tout l&apos;historique &#8594;
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

