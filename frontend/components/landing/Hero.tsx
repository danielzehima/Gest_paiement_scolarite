"use client";

import Link from "next/link";
import { ArrowRight, CheckCircle2, TrendingUp, Users, CreditCard } from "lucide-react";

const STATS = [
  { icon: TrendingUp, val: "120+",      label: "Écoles partenaires" },
  { icon: Users,      val: "45 000",    label: "Élèves suivis" },
  { icon: CreditCard, val: "98 M FCFA", label: "Encaissés Mobile Money" },
];

export function Hero() {
  return (
    <>
      {/* ─── NAVBAR ─────────────────────────────────────────────── */}
      <nav className="fixed top-0 inset-x-0 z-50 border-b"
        style={{ background: "rgba(2,6,23,0.92)", backdropFilter: "blur(20px)", borderColor: "rgba(255,255,255,0.08)" }}>
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">

          {/* Logo */}
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg flex items-center justify-center font-black text-white text-sm"
              style={{ background: "linear-gradient(135deg,#f97316,#ea580c)" }}>S</div>
            <span className="font-bold text-white text-lg tracking-tight">
              ScolarPay <span style={{ color: "#fb923c" }}>CI</span>
            </span>
          </div>

          {/* Nav links */}
          <div className="hidden md:flex items-center gap-8 text-sm font-medium" style={{ color: "#cbd5e1" }}>
            {[["#features","Fonctionnalités"],["#paiements","Paiements"],["#tarifs","Tarifs"]].map(([h,l]) => (
              <a key={h} href={h}
                className="transition-colors hover:text-white"
                style={{ color: "#94a3b8" }}
                onMouseEnter={e => (e.currentTarget.style.color = "white")}
                onMouseLeave={e => (e.currentTarget.style.color = "#94a3b8")}>
                {l}
              </a>
            ))}
          </div>

          {/* Actions */}
          <div className="flex items-center gap-3">
            <Link href="/auth/login"
              className="text-sm font-medium transition-colors hidden sm:block"
              style={{ color: "#94a3b8" }}
              onMouseEnter={e => (e.currentTarget.style.color = "white")}
              onMouseLeave={e => (e.currentTarget.style.color = "#94a3b8")}>
              Connexion
            </Link>
            <Link href="/auth/register"
              className="text-white text-sm font-bold px-4 py-2.5 rounded-xl transition-all"
              style={{ background: "linear-gradient(135deg,#f97316,#ea580c)", boxShadow: "0 0 20px rgba(249,115,22,0.4)" }}
              onMouseEnter={e => { (e.currentTarget as HTMLElement).style.boxShadow = "0 0 30px rgba(249,115,22,0.6)" }}
              onMouseLeave={e => { (e.currentTarget as HTMLElement).style.boxShadow = "0 0 20px rgba(249,115,22,0.4)" }}>
              Démarrer gratuitement
            </Link>
          </div>
        </div>
      </nav>

      {/* ─── HERO SECTION ───────────────────────────────────────── */}
      <section className="relative min-h-screen flex items-center overflow-hidden pt-16"
        style={{ background: "linear-gradient(135deg, #020617 0%, #0f172a 55%, #1e1035 100%)" }}>

        {/* Dot grid */}
        <div className="absolute inset-0" style={{
          backgroundImage: "radial-gradient(circle at 1px 1px, rgba(148,163,184,0.1) 1px, transparent 0)",
          backgroundSize: "36px 36px",
          opacity: 0.5,
        }} />

        {/* Glowing orbs */}
        <div className="absolute top-20 right-10 w-[500px] h-[500px] rounded-full blur-3xl pointer-events-none"
          style={{ background: "radial-gradient(circle, rgba(249,115,22,0.18), transparent 70%)" }} />
        <div className="absolute bottom-20 left-10 w-96 h-96 rounded-full blur-3xl pointer-events-none"
          style={{ background: "radial-gradient(circle, rgba(99,102,241,0.12), transparent 70%)" }} />

        <div className="relative max-w-6xl mx-auto px-6 py-24 grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">

          {/* ── Texte ─────────────────────────────────────────── */}
          <div>
            {/* Badge animé */}
            <div className="inline-flex items-center gap-2 text-sm font-semibold px-4 py-2 rounded-full mb-8"
              style={{
                background: "rgba(249,115,22,0.15)",
                border: "1px solid rgba(249,115,22,0.35)",
                color: "#fb923c",
              }}>
              <span className="w-2 h-2 rounded-full bg-orange-400 animate-pulse flex-shrink-0" />
              Conçu pour les écoles ivoiriennes 🇨🇮
            </div>

            {/* Titre */}
            <h1 className="text-5xl md:text-6xl font-extrabold text-white leading-[1.1] mb-6 tracking-tight">
              Fini les files<br />d'attente à la{" "}
              <span style={{
                background: "linear-gradient(90deg,#f97316,#fbbf24)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                backgroundClip: "text",
              }}>
                caisse
              </span>
            </h1>

            <p className="text-lg leading-relaxed mb-10 max-w-lg" style={{ color: "#cbd5e1" }}>
              Permettez à vos parents de payer les frais scolaires en{" "}
              <strong className="font-semibold" style={{ color: "white" }}>
                30 secondes via MTN, Orange ou Moov Money
              </strong>{" "}
              — depuis chez eux, sans se déplacer.
            </p>

            {/* CTA buttons */}
            <div className="flex flex-col sm:flex-row gap-3 mb-10">
              <Link href="/auth/register"
                className="inline-flex items-center justify-center gap-2 text-white font-bold px-8 py-4 rounded-2xl text-base transition-all group"
                style={{ background: "linear-gradient(135deg,#f97316,#ea580c)", boxShadow: "0 8px 30px rgba(249,115,22,0.45)" }}
                onMouseEnter={e => { (e.currentTarget as HTMLElement).style.boxShadow = "0 12px 40px rgba(249,115,22,0.65)" }}
                onMouseLeave={e => { (e.currentTarget as HTMLElement).style.boxShadow = "0 8px 30px rgba(249,115,22,0.45)" }}>
                Essai gratuit — 30 jours
                <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
              </Link>
              <a href="#features"
                className="inline-flex items-center justify-center gap-2 font-semibold px-8 py-4 rounded-2xl text-base transition-all border"
                style={{
                  background: "rgba(255,255,255,0.07)",
                  borderColor: "rgba(255,255,255,0.15)",
                  color: "#e2e8f0",
                }}
                onMouseEnter={e => {
                  (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.12)";
                  (e.currentTarget as HTMLElement).style.color = "white";
                }}
                onMouseLeave={e => {
                  (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.07)";
                  (e.currentTarget as HTMLElement).style.color = "#e2e8f0";
                }}>
                Voir comment ça marche
              </a>
            </div>

            {/* Trust badges */}
            <div className="flex flex-col sm:flex-row flex-wrap gap-4">
              {["Sans carte bancaire","Données sécurisées","Support WhatsApp inclus"].map(t => (
                <div key={t} className="flex items-center gap-2 text-sm font-medium" style={{ color: "#94a3b8" }}>
                  <CheckCircle2 size={15} style={{ color: "#fb923c", flexShrink: 0 }} />
                  {t}
                </div>
              ))}
            </div>
          </div>

          {/* ── Mockup Dashboard ──────────────────────────────── */}
          <div className="hidden lg:block relative">
            <div className="relative rounded-3xl p-6 shadow-2xl border"
              style={{
                background: "rgba(15,23,42,0.85)",
                borderColor: "rgba(255,255,255,0.1)",
                backdropFilter: "blur(20px)",
                boxShadow: "0 25px 60px rgba(0,0,0,0.5), 0 0 0 1px rgba(255,255,255,0.05)",
              }}>

              {/* Header */}
              <div className="flex items-center justify-between mb-5">
                <div>
                  <p className="text-xs font-medium mb-1" style={{ color: "#64748b" }}>Encaissements du jour</p>
                  <p className="text-3xl font-black text-white">
                    485 000 <span className="text-lg font-normal" style={{ color: "#64748b" }}>FCFA</span>
                  </p>
                </div>
                <span className="text-xs font-bold px-3 py-1.5 rounded-full"
                  style={{ background: "rgba(34,197,94,0.15)", color: "#4ade80", border: "1px solid rgba(34,197,94,0.25)" }}>
                  +12% ↑
                </span>
              </div>

              {/* Mini bar chart */}
              <div className="flex items-end gap-1.5 h-16 mb-5 px-1">
                {[40,65,50,80,55,90,72,85,95,60,78,100].map((h,i) => (
                  <div key={i} className="flex-1 rounded-sm transition-all"
                    style={{
                      height: `${h}%`,
                      background: i === 11
                        ? "linear-gradient(to top, #f97316, #fbbf24)"
                        : "rgba(249,115,22,0.2)"
                    }} />
                ))}
              </div>

              {/* Transactions */}
              {[
                { nom:"KONE Aminata",   mode:"MTN Money",    montant:"45 000", ok:true  },
                { nom:"BAMBA Seydou",   mode:"Orange Money", montant:"60 000", ok:true  },
                { nom:"OUATTARA Inès",  mode:"Moov Money",   montant:"30 000", ok:false },
              ].map(t => (
                <div key={t.nom} className="flex items-center justify-between py-3 border-t"
                  style={{ borderColor:"rgba(255,255,255,0.06)" }}>
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0"
                      style={{ background:"rgba(249,115,22,0.2)", color:"#fb923c" }}>
                      {t.nom[0]}
                    </div>
                    <div>
                      <p className="text-sm font-semibold" style={{ color: "#e2e8f0" }}>{t.nom}</p>
                      <p className="text-xs" style={{ color: "#64748b" }}>{t.mode}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold text-white">{t.montant} F</p>
                    <span className="text-xs font-semibold" style={{ color: t.ok ? "#4ade80" : "#fbbf24" }}>
                      {t.ok ? "✓ Payé" : "En attente"}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            {/* Floating badge */}
            <div className="absolute -bottom-4 -left-6 bg-white rounded-2xl shadow-2xl px-4 py-3 flex items-center gap-3"
              style={{ boxShadow: "0 20px 40px rgba(0,0,0,0.3)" }}>
              <div className="w-10 h-10 rounded-xl flex items-center justify-center text-xl flex-shrink-0"
                style={{ background:"rgba(34,197,94,0.12)" }}>✓</div>
              <div>
                <p className="text-xs text-gray-500 font-medium">Paiement reçu</p>
                <p className="text-sm font-black text-gray-900">45 000 FCFA</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── STATS BAR ──────────────────────────────────────────── */}
      <div className="bg-white border-b border-slate-100">
        <div className="max-w-6xl mx-auto px-6 py-10 grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-slate-100">
          {STATS.map(({ icon: Icon, val, label }) => (
            <div key={label} className="flex items-center justify-center gap-4 py-6 sm:py-0">
              <div className="w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0"
                style={{ background:"rgba(249,115,22,0.1)" }}>
                <Icon size={22} style={{ color: "#f97316" }} />
              </div>
              <div>
                <p className="text-2xl font-extrabold text-slate-900">{val}</p>
                <p className="text-sm font-medium mt-0.5" style={{ color: "#64748b" }}>{label}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
