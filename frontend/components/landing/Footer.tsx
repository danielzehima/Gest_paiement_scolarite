"use client";

import Link from "next/link";

const LINKS = {
  Produit: [
    { label: "Fonctionnalités",   href: "#features"  },
    { label: "Tarifs",            href: "#tarifs"    },
    { label: "Sécurité",          href: "#"          },
    { label: "Nouveautés",        href: "#"          },
  ],
  Ressources: [
    { label: "Documentation API", href: "/docs" },
    { label: "Guide admin",       href: "#"     },
    { label: "Tutoriels vidéo",   href: "#"     },
    { label: "Blog",              href: "#"     },
  ],
  Support: [
    { label: "Centre d'aide",      href: "#" },
    { label: "Contacter l'équipe", href: "#" },
    { label: "WhatsApp Support",   href: "#" },
    { label: "Signaler un bug",    href: "#" },
  ],
};

export function Footer() {
  return (
    <footer style={{ background: "#020617" }}>

      {/* ── CTA Banner ────────────────────────────────────────── */}
      <div className="px-6 py-20"
        style={{ background: "linear-gradient(135deg,#c2410c 0%,#f97316 50%,#fb923c 100%)" }}>
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl md:text-4xl font-extrabold text-white mb-4 leading-tight">
            Prêt à digitaliser la gestion<br className="hidden md:block" /> des paiements de votre école ?
          </h2>
          <p className="text-lg mb-10 max-w-xl mx-auto" style={{ color: "rgba(255,237,213,0.9)" }}>
            Rejoignez les 120+ écoles ivoiriennes qui ont dit adieu aux files d'attente à la caisse.
          </p>
          <Link href="/auth/register"
            className="inline-flex items-center gap-2 font-extrabold px-10 py-5 rounded-2xl text-base transition-all"
            style={{
              background: "white",
              color: "#ea580c",
              boxShadow: "0 8px 30px rgba(0,0,0,0.25)",
            }}
            onMouseEnter={e => {
              (e.currentTarget as HTMLElement).style.transform = "translateY(-2px)";
              (e.currentTarget as HTMLElement).style.boxShadow = "0 16px 40px rgba(0,0,0,0.3)";
            }}
            onMouseLeave={e => {
              (e.currentTarget as HTMLElement).style.transform = "translateY(0)";
              (e.currentTarget as HTMLElement).style.boxShadow = "0 8px 30px rgba(0,0,0,0.25)";
            }}>
            Commencer l'essai gratuit →
          </Link>
          <p className="text-sm mt-5" style={{ color: "rgba(255,237,213,0.7)" }}>
            Aucune carte bancaire · Accès immédiat · Support inclus
          </p>
        </div>
      </div>

      {/* ── Footer links ──────────────────────────────────────── */}
      <div className="max-w-6xl mx-auto px-6 py-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10 mb-12">

          {/* Brand */}
          <div>
            <div className="flex items-center gap-2.5 mb-5">
              <div className="w-9 h-9 rounded-xl flex items-center justify-center font-black text-white"
                style={{ background: "linear-gradient(135deg,#f97316,#ea580c)" }}>
                S
              </div>
              <span className="font-bold text-white text-lg tracking-tight">ScolarPay CI</span>
            </div>
            <p className="text-sm leading-relaxed mb-6" style={{ color: "#64748b" }}>
              La plateforme de gestion des frais scolaires pensée pour la Côte d'Ivoire.
            </p>
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse flex-shrink-0" />
              <span className="text-xs" style={{ color: "#475569" }}>Tous les services opérationnels</span>
            </div>
          </div>

          {/* Nav columns */}
          {Object.entries(LINKS).map(([category, items]) => (
            <div key={category}>
              <h4 className="text-white font-semibold text-sm mb-5 tracking-wide">{category}</h4>
              <ul className="space-y-3">
                {items.map(item => (
                  <li key={item.label}>
                    <a href={item.href}
                      className="text-sm transition-colors"
                      style={{ color: "#64748b" }}
                      onMouseEnter={e => (e.currentTarget.style.color = "#e2e8f0")}
                      onMouseLeave={e => (e.currentTarget.style.color = "#64748b")}>
                      {item.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Bottom bar */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-4 pt-8"
          style={{ borderTop: "1px solid rgba(255,255,255,0.07)" }}>
          <p className="text-sm" style={{ color: "#475569" }}>
            © 2026 ScolarPay CI. Tous droits réservés.
          </p>
          <div className="flex items-center gap-6 text-sm">
            {["Confidentialité","CGU","Mentions légales"].map(l => (
              <a key={l} href="#"
                className="transition-colors"
                style={{ color: "#475569" }}
                onMouseEnter={e => (e.currentTarget.style.color = "#e2e8f0")}
                onMouseLeave={e => (e.currentTarget.style.color = "#475569")}>
                {l}
              </a>
            ))}
          </div>
          <p className="text-sm" style={{ color: "#475569" }}>Fabriqué avec ♥ en Côte d'Ivoire 🇨🇮</p>
        </div>
      </div>
    </footer>
  );
}
