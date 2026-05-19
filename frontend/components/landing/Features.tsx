"use client";

import {
  Smartphone, BarChart3, FileText, AlertTriangle,
  Users, Shield, Bell, Zap,
} from "lucide-react";

interface Card {
  icon: React.ElementType;
  title: string;
  desc: string;
  wide?: boolean;
  dark?: boolean;
  iconColor: string;
  iconBg: string;
  accent: string;
}

const CARDS: Card[] = [
  {
    icon: Smartphone,
    title: "Paiement Mobile Money en 30 secondes",
    desc: "Les parents paient depuis leur téléphone avec MTN Money, Orange Money ou Moov Money. Zéro déplacement, zéro file d'attente. La confirmation est instantanée.",
    wide: true,
    dark: true,
    iconColor: "#fb923c",
    iconBg: "rgba(249,115,22,0.2)",
    accent: "#f97316",
  },
  {
    icon: BarChart3,
    title: "Tableau de bord en temps réel",
    desc: "Visualisez chaque encaissement dès qu'il arrive. Filtrez par classe, par tranche ou par date. Tout en un coup d'œil.",
    iconColor: "#3b82f6",
    iconBg: "rgba(59,130,246,0.12)",
    accent: "#3b82f6",
  },
  {
    icon: AlertTriangle,
    title: "Zéro arriéré oublié",
    desc: "Détection automatique des impayés et envoi de rappels WhatsApp aux parents en retard.",
    iconColor: "#f97316",
    iconBg: "rgba(249,115,22,0.12)",
    accent: "#f97316",
  },
  {
    icon: FileText,
    title: "Reçus PDF automatiques",
    desc: "Chaque paiement génère un reçu officiel envoyé directement sur WhatsApp du parent.",
    iconColor: "#22c55e",
    iconBg: "rgba(34,197,94,0.12)",
    accent: "#22c55e",
  },
  {
    icon: Bell,
    title: "Rappels automatiques",
    desc: "Planifiez des rappels hebdomadaires. Fini les appels téléphoniques chronophages.",
    iconColor: "#a855f7",
    iconBg: "rgba(168,85,247,0.12)",
    accent: "#a855f7",
  },
  {
    icon: Users,
    title: "Gestion multi-classes, un seul espace",
    desc: "Toutes vos classes, tranches de paiement et listes d'élèves dans une interface pensée pour les directeurs ivoiriens. Simple, rapide, et sans formation requise.",
    wide: true,
    dark: false,
    iconColor: "#6366f1",
    iconBg: "rgba(99,102,241,0.12)",
    accent: "#6366f1",
  },
  {
    icon: Shield,
    title: "Données 100 % sécurisées",
    desc: "Chiffrement de bout en bout. Vos données financières sont protégées selon les standards internationaux.",
    iconColor: "#14b8a6",
    iconBg: "rgba(20,184,166,0.12)",
    accent: "#14b8a6",
  },
  {
    icon: Zap,
    title: "Rapports PDF en 1 clic",
    desc: "Exportez le bilan complet des encaissements par classe ou par mois, prêt à remettre à votre comptable.",
    iconColor: "#eab308",
    iconBg: "rgba(234,179,8,0.12)",
    accent: "#eab308",
  },
];

function BentoCard({ icon: Icon, title, desc, wide, dark, iconColor, iconBg, accent }: Card) {
  const baseStyle = dark
    ? {
        background: "linear-gradient(135deg,#0f172a 0%,#1e1b4b 100%)",
        border: "1px solid rgba(255,255,255,0.1)",
      }
    : {
        background: "#ffffff",
        border: "1px solid #e2e8f0",
      };

  return (
    <div
      className={`relative rounded-3xl p-7 flex flex-col gap-5 group transition-all duration-300 hover:-translate-y-1${wide ? " md:col-span-2" : ""}`}
      style={{ ...baseStyle, boxShadow: "0 4px 24px rgba(0,0,0,0.07)" }}
      onMouseEnter={e => {
        (e.currentTarget as HTMLElement).style.boxShadow = `0 20px 50px rgba(0,0,0,0.12), 0 0 0 1px ${accent}40`;
      }}
      onMouseLeave={e => {
        (e.currentTarget as HTMLElement).style.boxShadow = "0 4px 24px rgba(0,0,0,0.07)";
      }}
    >
      {/* Radial glow on hover */}
      <div className="absolute inset-0 rounded-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
        style={{ background: `radial-gradient(circle at 30% 30%, ${accent}0a, transparent 65%)` }} />

      {/* Icon */}
      <div className="w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0"
        style={{ background: iconBg }}>
        <Icon size={22} style={{ color: iconColor }} strokeWidth={1.8} />
      </div>

      {/* Text */}
      <div>
        <h3 className="text-lg font-bold mb-2 leading-snug"
          style={{ color: dark ? "#f1f5f9" : "#0f172a" }}>
          {title}
        </h3>
        <p className="text-sm leading-relaxed"
          style={{ color: dark ? "#94a3b8" : "#475569" }}>
          {desc}
        </p>
      </div>

      {/* Bottom accent line */}
      <div className="h-0.5 w-0 group-hover:w-10 transition-all duration-500 rounded-full mt-auto"
        style={{ background: accent }} />
    </div>
  );
}

export function Features() {
  return (
    <section id="features" className="py-28 px-6" style={{ background: "#f8fafc" }}>
      <div className="max-w-6xl mx-auto">

        {/* Header */}
        <div className="text-center mb-16">
          <span className="inline-block font-bold text-sm uppercase tracking-widest mb-4 px-4 py-1.5 rounded-full"
            style={{ color: "#ea580c", background: "rgba(249,115,22,0.1)", border: "1px solid rgba(249,115,22,0.2)" }}>
            Fonctionnalités
          </span>
          <h2 className="text-4xl md:text-5xl font-extrabold leading-tight mb-5" style={{ color: "#0f172a" }}>
            Tout ce dont votre école<br className="hidden md:block" /> a besoin
          </h2>
          <p className="text-lg max-w-xl mx-auto leading-relaxed" style={{ color: "#475569" }}>
            Une plateforme complète, pensée pour les réalités des établissements scolaires ivoiriens — simple, rapide, et sans formation requise.
          </p>
        </div>

        {/* Bento grid — 2 colonnes propres */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {CARDS.map(card => <BentoCard key={card.title} {...card} />)}
        </div>
      </div>
    </section>
  );
}
