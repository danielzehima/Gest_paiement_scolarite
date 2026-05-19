"use client";

import Link from "next/link";
import { ArrowRight, CheckCircle2 } from "lucide-react";

const OPERATORS = [
  {
    name: "MTN Money",
    letter: "M",
    coverage: "35M+ abonnés en Côte d'Ivoire",
    gradient: "linear-gradient(135deg,#fbbf24,#f59e0b)",
    glow: "rgba(251,191,36,0.35)",
    textDark: true,
  },
  {
    name: "Orange Money",
    letter: "O",
    coverage: "28M+ abonnés en Côte d'Ivoire",
    gradient: "linear-gradient(135deg,#f97316,#ea580c)",
    glow: "rgba(249,115,22,0.4)",
    textDark: false,
  },
  {
    name: "Moov Money",
    letter: "M",
    coverage: "12M+ abonnés en Côte d'Ivoire",
    gradient: "linear-gradient(135deg,#3b82f6,#2563eb)",
    glow: "rgba(59,130,246,0.35)",
    textDark: false,
  },
];

const PERKS = [
  "Paiement instantané",
  "Confirmation automatique",
  "Reçu WhatsApp envoyé",
];

const STEPS = [
  {
    num: "01",
    title: "Le directeur crée le profil de l'élève",
    desc: "Ajoutez l'élève, sa classe et ses tranches de paiement en moins de 2 minutes.",
  },
  {
    num: "02",
    title: "Le parent reçoit un lien de paiement",
    desc: "Via WhatsApp, le parent clique et choisit son opérateur Mobile Money depuis son téléphone.",
  },
  {
    num: "03",
    title: "Paiement confirmé en 30 secondes",
    desc: "L'argent est débité, le reçu PDF est généré et le tableau de bord se met à jour en temps réel.",
  },
];

export function MobileMoneySection() {
  return (
    <section id="paiements" className="py-28 px-6 relative overflow-hidden"
      style={{ background: "linear-gradient(160deg,#020617 0%,#0f172a 40%,#1a0a30 100%)" }}>

      {/* Décors */}
      <div className="absolute inset-0" style={{
        backgroundImage: "radial-gradient(circle at 1px 1px, rgba(148,163,184,0.07) 1px, transparent 0)",
        backgroundSize: "40px 40px"
      }} />
      <div className="absolute top-0 left-1/2 -translate-x-1/2 h-px w-full max-w-5xl"
        style={{ background: "linear-gradient(90deg,transparent,rgba(249,115,22,0.4),transparent)" }} />
      <div className="absolute top-1/3 right-0 w-96 h-96 rounded-full blur-3xl opacity-15 pointer-events-none"
        style={{ background: "radial-gradient(circle,#f97316,transparent)" }} />
      <div className="absolute bottom-1/4 left-0 w-64 h-64 rounded-full blur-3xl opacity-10 pointer-events-none"
        style={{ background: "radial-gradient(circle,#6366f1,transparent)" }} />

      <div className="max-w-6xl mx-auto relative">

        {/* ── Header ─────────────────────────────────────────── */}
        <div className="text-center mb-20">
          <span className="inline-block font-bold text-sm uppercase tracking-widest mb-4 px-4 py-1.5 rounded-full"
            style={{
              color: "#fb923c",
              background: "rgba(249,115,22,0.14)",
              border: "1px solid rgba(249,115,22,0.3)"
            }}>
            Mobile Money
          </span>
          <h2 className="text-4xl md:text-5xl font-extrabold text-white leading-tight mb-5">
            Compatible avec{" "}
            <span style={{
              background: "linear-gradient(90deg,#f97316,#fbbf24)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              backgroundClip: "text",
            }}>
              tous vos opérateurs
            </span>
          </h2>
          <p className="text-lg max-w-xl mx-auto leading-relaxed" style={{ color: "#cbd5e1" }}>
            Aucune banque requise. Vos parents paient avec ce qu'ils utilisent déjà chaque jour.
          </p>
        </div>

        {/* ── Operator cards ──────────────────────────────────── */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-24">
          {OPERATORS.map(op => (
            <div key={op.name}
              className="rounded-3xl p-8 flex flex-col gap-6 transition-all duration-300 hover:-translate-y-2"
              style={{
                background: "rgba(255,255,255,0.05)",
                border: "1px solid rgba(255,255,255,0.1)",
                boxShadow: "0 4px 24px rgba(0,0,0,0.3)",
              }}
              onMouseEnter={e => {
                (e.currentTarget as HTMLElement).style.boxShadow = `0 24px 60px ${op.glow}`;
                (e.currentTarget as HTMLElement).style.borderColor = `rgba(255,255,255,0.15)`;
              }}
              onMouseLeave={e => {
                (e.currentTarget as HTMLElement).style.boxShadow = "0 4px 24px rgba(0,0,0,0.3)";
                (e.currentTarget as HTMLElement).style.borderColor = "rgba(255,255,255,0.1)";
              }}>

              {/* Logo */}
              <div className="w-16 h-16 rounded-2xl flex items-center justify-center flex-shrink-0"
                style={{ background: op.gradient, boxShadow: `0 8px 24px ${op.glow}` }}>
                <span className="text-2xl font-black"
                  style={{ color: op.textDark ? "#1e1a00" : "white" }}>
                  {op.letter}
                </span>
              </div>

              <div>
                <h3 className="text-xl font-bold text-white mb-1">{op.name}</h3>
                <p className="text-sm mb-5" style={{ color: "#94a3b8" }}>{op.coverage}</p>
                <div className="space-y-3">
                  {PERKS.map(p => (
                    <div key={p} className="flex items-center gap-2.5 text-sm" style={{ color: "#cbd5e1" }}>
                      <CheckCircle2 size={15} style={{ color: "#fb923c", flexShrink: 0 }} />
                      {p}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Séparateur */}
        <div className="h-px mb-24"
          style={{ background: "linear-gradient(90deg,transparent,rgba(255,255,255,0.12),transparent)" }} />

        {/* ── Comment ça marche ───────────────────────────────── */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">

          {/* Texte gauche */}
          <div>
            <span className="inline-block font-bold text-sm uppercase tracking-widest mb-4 px-4 py-1.5 rounded-full"
              style={{
                color: "#fb923c",
                background: "rgba(249,115,22,0.12)",
                border: "1px solid rgba(249,115,22,0.25)"
              }}>
              Comment ça marche
            </span>
            <h3 className="text-3xl md:text-4xl font-extrabold text-white mb-5 leading-tight">
              De l'inscription au paiement<br className="hidden md:block" /> en 3 étapes simples
            </h3>
            <p className="leading-relaxed mb-10" style={{ color: "#cbd5e1" }}>
              ScolarPay CI est aussi simple qu'envoyer un message WhatsApp — même pour les parents peu habitués aux outils numériques.
            </p>
            <Link href="/auth/register"
              className="inline-flex items-center gap-2 text-white font-bold px-7 py-4 rounded-2xl transition-all group"
              style={{
                background: "linear-gradient(135deg,#f97316,#ea580c)",
                boxShadow: "0 8px 30px rgba(249,115,22,0.45)"
              }}
              onMouseEnter={e => { (e.currentTarget as HTMLElement).style.boxShadow = "0 12px 40px rgba(249,115,22,0.65)" }}
              onMouseLeave={e => { (e.currentTarget as HTMLElement).style.boxShadow = "0 8px 30px rgba(249,115,22,0.45)" }}>
              Démarrer maintenant
              <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>

          {/* Steps timeline */}
          <div className="space-y-0">
            {STEPS.map((step, i) => (
              <div key={step.num} className="flex gap-6">
                <div className="flex flex-col items-center">
                  <div className="w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0"
                    style={{
                      background: "rgba(249,115,22,0.14)",
                      border: "1px solid rgba(249,115,22,0.3)"
                    }}>
                    <span className="font-black text-sm" style={{ color: "#fb923c" }}>{step.num}</span>
                  </div>
                  {i < STEPS.length - 1 && (
                    <div className="w-px flex-1 my-2"
                      style={{ background: "rgba(255,255,255,0.12)" }} />
                  )}
                </div>
                <div className="pb-10">
                  <h4 className="text-white font-bold text-lg mb-2 leading-snug">{step.title}</h4>
                  <p className="text-sm leading-relaxed" style={{ color: "#94a3b8" }}>{step.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
