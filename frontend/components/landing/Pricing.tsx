"use client";

import Link from "next/link";
import { useState } from "react";

/* ─────────────────────────────────────────────
   Icône "check" SVG inline (pas de dépendance)
───────────────────────────────────────────── */
function Check({ color = "#22c55e" }: { color?: string }) {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
      <circle cx="12" cy="12" r="11" fill={color} fillOpacity="0.15" />
      <path d="M7 12.5l3.5 3.5 6.5-7" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/* ─────────────────────────────────────────────
   Données des plans
───────────────────────────────────────────── */
const PLANS = [
  {
    id: "essor",
    badge: null,
    nom: "Essor",
    tagline: "Pour démarrer sans risque",
    prix: "Gratuit",
    sousTexte: "pour toujours",
    cta: "Commencer gratuitement",
    ctaHref: "/auth/register",
    featured: false,
    features: [
      "Jusqu'à 100 élèves",
      "Suivi des paiements (saisie manuelle)",
      "Reçus numériques PDF basiques",
      "Tableau de bord simplifié",
      "Accès depuis smartphone et PC",
      "Support par e-mail",
    ],
    nonInclus: [
      "Mobile Money automatique",
      "Relances SMS / WhatsApp",
      "Exports comptables",
    ],
  },
  {
    id: "performance",
    badge: "⭐ Plus populaire",
    nom: "Performance",
    tagline: "L'outil qu'utilisent les meilleurs établissements",
    prix: "1 000 FCFA",
    sousTexte: "par élève / an",
    cta: "Choisir Performance",
    ctaHref: "/auth/register",
    featured: true,
    features: [
      "Élèves illimités",
      "Mobile Money automatique (Wave, Orange, MTN, Moov)",
      "Relances automatiques SMS & WhatsApp",
      "Gestion des tranches & à-comptes",
      "Historique comptable exportable (PDF / Excel)",
      "Tableau de bord analytique complet",
      "Reçus personnalisés avec logo de l'école",
      "Support prioritaire 6j/7",
    ],
    nonInclus: [],
  },
  {
    id: "institution",
    badge: null,
    nom: "Institution",
    tagline: "Pour les groupes scolaires & universités",
    prix: "Sur devis",
    sousTexte: "tarif personnalisé",
    cta: "Contacter notre équipe",
    ctaHref: "mailto:contact@scolarypay.ci",
    featured: false,
    features: [
      "Multi-établissements centralisés",
      "Intégration système d'information existant",
      "Formation du personnel administratif sur place",
      "Support technique dédié 7j/7",
      "SLA de disponibilité garanti",
      "Personnalisation complète (logo, couleurs, domaine)",
      "Accompagnement à la migration des données",
    ],
    nonInclus: [],
  },
] as const;

/* ─────────────────────────────────────────────
   Composant principal
───────────────────────────────────────────── */
export function Pricing() {
  const [hovered, setHovered] = useState<string | null>(null);

  return (
    <section
      style={{ background: "linear-gradient(180deg,#0f172a 0%,#020617 100%)" }}
      className="relative overflow-hidden py-24 px-4"
    >
      {/* Décor fond */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          backgroundImage:
            "radial-gradient(circle at 1px 1px, rgba(148,163,184,0.05) 1px, transparent 0)",
          backgroundSize: "40px 40px",
        }}
      />
      <div
        className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[300px] pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse at center, rgba(249,115,22,0.12) 0%, transparent 70%)",
        }}
      />

      <div className="relative max-w-6xl mx-auto">

        {/* ── En-tête ── */}
        <div className="text-center mb-14">
          <span
            className="inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-semibold mb-4 tracking-widest uppercase"
            style={{
              background: "rgba(249,115,22,0.1)",
              border: "1px solid rgba(249,115,22,0.25)",
              color: "#fb923c",
            }}
          >
            Tarifs transparents
          </span>
          <h2
            className="text-3xl sm:text-4xl font-extrabold text-white leading-tight mb-4"
          >
            Un tarif simple,{" "}
            <span
              style={{
                backgroundImage: "linear-gradient(90deg,#f97316,#fbbf24)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
              }}
            >
              adapté à votre école
            </span>
          </h2>
          <p className="max-w-xl mx-auto text-base leading-relaxed" style={{ color: "#94a3b8" }}>
            Payez uniquement en fonction de votre effectif. Aucun engagement à long terme.
            Changez ou résiliez à tout moment.
          </p>
        </div>

        {/* ── Cartes ── */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-start">
          {PLANS.map((plan) => {
            const isHov = hovered === plan.id;

            if (plan.featured) {
              /* ─── Carte FEATURED (Performance) ─── */
              return (
                <div
                  key={plan.id}
                  onMouseEnter={() => setHovered(plan.id)}
                  onMouseLeave={() => setHovered(null)}
                  className="relative rounded-3xl p-px transition-all duration-300 md:-mt-4 md:mb-4 order-first md:order-none"
                  style={{
                    background: isHov
                      ? "linear-gradient(135deg,#f97316,#fbbf24,#f97316)"
                      : "linear-gradient(135deg,#f97316,#ea580c)",
                    boxShadow: isHov
                      ? "0 0 60px rgba(249,115,22,0.45), 0 20px 40px rgba(0,0,0,0.5)"
                      : "0 0 40px rgba(249,115,22,0.25), 0 20px 40px rgba(0,0,0,0.4)",
                  }}
                >
                  {/* Badge */}
                  <div className="absolute -top-4 inset-x-0 flex justify-center">
                    <span
                      className="inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-bold shadow-lg"
                      style={{
                        background: "linear-gradient(135deg,#f97316,#fbbf24)",
                        color: "#fff",
                        boxShadow: "0 4px 16px rgba(249,115,22,0.5)",
                      }}
                    >
                      {plan.badge}
                    </span>
                  </div>

                  <div
                    className="rounded-[22px] p-6 sm:p-8 h-full"
                    style={{ background: "#0f172a" }}
                  >
                    {/* Nom + tagline */}
                    <p className="text-xs font-semibold uppercase tracking-widest mb-1" style={{ color: "#fb923c" }}>
                      {plan.nom}
                    </p>
                    <p className="text-sm mb-6" style={{ color: "#94a3b8" }}>{plan.tagline}</p>

                    {/* Prix */}
                    <div className="mb-6">
                      <div className="flex items-end gap-1">
                        <span className="text-4xl font-extrabold text-white leading-none">{plan.prix}</span>
                      </div>
                      <p className="text-sm mt-1" style={{ color: "#64748b" }}>{plan.sousTexte}</p>
                      <p className="text-xs mt-1 font-medium" style={{ color: "#fb923c" }}>
                        Exemple : 200 élèves = 200 000 FCFA/an
                      </p>
                    </div>

                    {/* Séparateur */}
                    <div className="h-px mb-6" style={{ background: "rgba(249,115,22,0.2)" }} />

                    {/* Features */}
                    <ul className="space-y-3 mb-8">
                      {plan.features.map((f) => (
                        <li key={f} className="flex items-start gap-3 text-sm" style={{ color: "#cbd5e1" }}>
                          <span className="mt-0.5 flex-shrink-0"><Check color="#f97316" /></span>
                          {f}
                        </li>
                      ))}
                    </ul>

                    {/* CTA */}
                    <Link
                      href={plan.ctaHref}
                      className="block w-full text-center font-bold text-white py-4 rounded-2xl text-sm transition-all duration-200"
                      style={{
                        background: "linear-gradient(135deg,#f97316,#ea580c)",
                        boxShadow: isHov
                          ? "0 8px 30px rgba(249,115,22,0.6)"
                          : "0 4px 20px rgba(249,115,22,0.4)",
                        transform: isHov ? "translateY(-1px)" : "none",
                      }}
                    >
                      {plan.cta} →
                    </Link>
                  </div>
                </div>
              );
            }

            /* ─── Cartes normales (Essor & Institution) ─── */
            return (
              <div
                key={plan.id}
                onMouseEnter={() => setHovered(plan.id)}
                onMouseLeave={() => setHovered(null)}
                className="rounded-3xl p-6 sm:p-8 transition-all duration-300"
                style={{
                  background: "rgba(15,23,42,0.7)",
                  border: isHov
                    ? "1px solid rgba(249,115,22,0.4)"
                    : "1px solid rgba(255,255,255,0.08)",
                  backdropFilter: "blur(10px)",
                  boxShadow: isHov
                    ? "0 20px 40px rgba(0,0,0,0.4)"
                    : "0 4px 24px rgba(0,0,0,0.25)",
                  transform: isHov ? "translateY(-2px)" : "none",
                }}
              >
                {/* Nom + tagline */}
                <p
                  className="text-xs font-semibold uppercase tracking-widest mb-1"
                  style={{ color: plan.id === "institution" ? "#a78bfa" : "#34d399" }}
                >
                  {plan.nom}
                </p>
                <p className="text-sm mb-6" style={{ color: "#94a3b8" }}>{plan.tagline}</p>

                {/* Prix */}
                <div className="mb-6">
                  <span className="text-4xl font-extrabold text-white leading-none">{plan.prix}</span>
                  <p className="text-sm mt-1" style={{ color: "#64748b" }}>{plan.sousTexte}</p>
                  {plan.id === "essor" && (
                    <p className="text-xs mt-1 font-medium" style={{ color: "#34d399" }}>
                      Aucune carte bancaire requise
                    </p>
                  )}
                  {plan.id === "institution" && (
                    <p className="text-xs mt-1 font-medium" style={{ color: "#a78bfa" }}>
                      Adapté à votre effectif réel
                    </p>
                  )}
                </div>

                {/* Séparateur */}
                <div
                  className="h-px mb-6"
                  style={{
                    background:
                      plan.id === "institution"
                        ? "rgba(167,139,250,0.15)"
                        : "rgba(52,211,153,0.15)",
                  }}
                />

                {/* Features incluses */}
                <ul className="space-y-3 mb-4">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-start gap-3 text-sm" style={{ color: "#cbd5e1" }}>
                      <span className="mt-0.5 flex-shrink-0">
                        <Check color={plan.id === "institution" ? "#a78bfa" : "#22c55e"} />
                      </span>
                      {f}
                    </li>
                  ))}
                </ul>

                {/* Features NON incluses (Essor seulement) */}
                {plan.nonInclus.length > 0 && (
                  <ul className="space-y-2.5 mb-6">
                    {plan.nonInclus.map((f) => (
                      <li key={f} className="flex items-start gap-3 text-sm" style={{ color: "#475569" }}>
                        <span className="mt-0.5 flex-shrink-0">
                          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
                            <circle cx="12" cy="12" r="11" fill="rgba(100,116,139,0.1)" />
                            <path d="M8 12h8" stroke="#475569" strokeWidth="2" strokeLinecap="round" />
                          </svg>
                        </span>
                        <span className="line-through">{f}</span>
                      </li>
                    ))}
                  </ul>
                )}
                {plan.nonInclus.length === 0 && <div className="mb-6" />}

                {/* CTA */}
                <Link
                  href={plan.ctaHref}
                  className="block w-full text-center font-semibold py-3.5 rounded-2xl text-sm transition-all duration-200"
                  style={
                    plan.id === "institution"
                      ? {
                          background: "rgba(167,139,250,0.1)",
                          border: "1px solid rgba(167,139,250,0.3)",
                          color: "#c4b5fd",
                        }
                      : {
                          background: "rgba(52,211,153,0.08)",
                          border: "1px solid rgba(52,211,153,0.25)",
                          color: "#34d399",
                        }
                  }
                  onMouseEnter={(e) => {
                    const el = e.currentTarget as HTMLElement;
                    el.style.background =
                      plan.id === "institution"
                        ? "rgba(167,139,250,0.18)"
                        : "rgba(52,211,153,0.15)";
                  }}
                  onMouseLeave={(e) => {
                    const el = e.currentTarget as HTMLElement;
                    el.style.background =
                      plan.id === "institution"
                        ? "rgba(167,139,250,0.1)"
                        : "rgba(52,211,153,0.08)";
                  }}
                >
                  {plan.cta} →
                </Link>
              </div>
            );
          })}
        </div>

        {/* ── FAQ rapide ── */}
        <div
          className="mt-10 rounded-2xl px-6 py-5 flex flex-col sm:flex-row items-center justify-between gap-4"
          style={{
            background: "rgba(255,255,255,0.03)",
            border: "1px solid rgba(255,255,255,0.07)",
          }}
        >
          <div className="flex items-center gap-3">
            <span className="text-2xl">🔒</span>
            <div>
              <p className="text-white font-semibold text-sm">Paiement 100 % sécurisé</p>
              <p className="text-xs" style={{ color: "#64748b" }}>
                Pas de frais cachés · Annulation possible à tout moment · Données hébergées en Europe
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-2xl">💬</span>
            <div>
              <p className="text-white font-semibold text-sm">Une question ?</p>
              <a
                href="mailto:contact@scolarypay.ci"
                className="text-xs font-medium"
                style={{ color: "#fb923c" }}
                onMouseEnter={e => ((e.currentTarget as HTMLElement).style.color = "#fdba74")}
                onMouseLeave={e => ((e.currentTarget as HTMLElement).style.color = "#fb923c")}
              >
                contact@scolarypay.ci →
              </a>
            </div>
          </div>
        </div>

        {/* ── Garantie bas de page ── */}
        <p className="text-center text-sm mt-8" style={{ color: "#475569" }}>
          Pas de frais cachés. Annulation possible à tout moment.{" "}
          <span style={{ color: "#64748b" }}>
            Votre abonnement est calculé sur l'effectif réel inscrit sur la plateforme.
          </span>
        </p>
      </div>
    </section>
  );
}
