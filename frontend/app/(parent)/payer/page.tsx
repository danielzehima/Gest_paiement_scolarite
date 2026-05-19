"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";
import { clsx } from "clsx";

const MODES = [
  { id: "mtn_money",    label: "MTN Money",    logo: "🟡" },
  { id: "orange_money", label: "Orange Money", logo: "🟠" },
  { id: "moov_money",   label: "Moov Money",   logo: "🔵" },
];

export default function PayerPage() {
  const router = useRouter();
  const [mode, setMode] = useState<string | null>(null);
  const [telephone, setTelephone] = useState("");
  const [montant, setMontant] = useState("60000");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handlePayer = async () => {
    if (!mode || !telephone || !montant) return;
    setLoading(true);
    setError(null);
    try {
      const resp = await api.post("/paiements/initier", {
        eleve_id: "REMPLACER_PAR_UUID_ELEVE",
        montant: Number(montant),
        mode_paiement: mode,
        telephone_payeur: telephone,
      });
      const { redirect_url } = resp.data;
      if (redirect_url) {
        window.location.href = redirect_url;
      } else {
        router.push("/mon-compte");
      }
    } catch {
      setError("Erreur lors du paiement. Réessayez.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="px-4 pt-6 space-y-6 pb-6">
      <h1 className="text-xl font-bold text-gray-900">Payer les frais scolaires</h1>

      {/* Choix du mode */}
      <div>
        <p className="text-sm font-medium text-gray-700 mb-3">Choisissez votre opérateur</p>
        <div className="grid grid-cols-3 gap-3">
          {MODES.map((m) => (
            <button
              key={m.id}
              onClick={() => setMode(m.id)}
              className={clsx(
                "flex flex-col items-center gap-1 p-4 rounded-2xl border-2 transition-all",
                mode === m.id
                  ? "border-primary-500 bg-primary-50"
                  : "border-gray-200 bg-white"
              )}
            >
              <span className="text-3xl">{m.logo}</span>
              <span className="text-xs font-medium">{m.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Téléphone */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Numéro Mobile Money
        </label>
        <input
          type="tel"
          placeholder="+225 07 00 00 00"
          value={telephone}
          onChange={(e) => setTelephone(e.target.value)}
          className="w-full border border-gray-300 rounded-xl px-4 py-3 text-base focus:ring-2 focus:ring-primary-500 focus:outline-none"
        />
      </div>

      {/* Montant */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Montant (FCFA)</label>
        <input
          type="number"
          value={montant}
          onChange={(e) => setMontant(e.target.value)}
          className="w-full border border-gray-300 rounded-xl px-4 py-3 text-base focus:ring-2 focus:ring-primary-500 focus:outline-none"
        />
      </div>

      {error && (
        <p className="text-red-600 text-sm bg-red-50 rounded-lg px-4 py-2">{error}</p>
      )}

      <button
        onClick={handlePayer}
        disabled={!mode || !telephone || loading}
        className="w-full bg-primary-600 text-white font-semibold py-4 rounded-2xl text-base disabled:opacity-40 hover:bg-primary-700 transition-colors"
      >
        {loading ? "Traitement…" : `Payer ${Number(montant).toLocaleString("fr-CI")} FCFA`}
      </button>

      <p className="text-xs text-center text-gray-400">
        Paiement sécurisé via CinetPay • Reçu envoyé par WhatsApp
      </p>
    </div>
  );
}
