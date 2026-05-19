"use client";

import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { clsx } from "clsx";

export default function MonComptePage() {
  // En production, eleve_id vient du token JWT du parent
  const { data: transactions, isLoading } = useQuery({
    queryKey: ["transactions-parent"],
    queryFn: () => api.get("/paiements/").then((r) => r.data),
  });

  return (
    <div className="px-4 pt-6 space-y-5">
      {/* Header enfant */}
      <div className="bg-primary-600 rounded-2xl p-5 text-white">
        <p className="text-sm opacity-80">Bonjour,</p>
        <h1 className="text-xl font-bold">Madame KOUAME Aya</h1>
        <p className="text-sm opacity-70 mt-1">KONE Aminata — CM2 A</p>
      </div>

      {/* Situation financière */}
      <div className="bg-white rounded-2xl border border-gray-200 p-5">
        <h2 className="font-semibold text-gray-900 mb-3">Situation des frais</h2>
        <div className="space-y-3">
          <ProgressRow label="Tranche 1 (Inscription)" montant={60000} paye={60000} />
          <ProgressRow label="Tranche 2 (Janvier)"    montant={60000} paye={30000} />
          <ProgressRow label="Tranche 3 (Avril)"      montant={60000} paye={0} />
        </div>
        <div className="mt-4 pt-4 border-t flex justify-between text-sm">
          <span className="text-gray-500">Reste à payer</span>
          <span className="font-bold text-red-600">90 000 FCFA</span>
        </div>
      </div>

      {/* Historique */}
      <div className="bg-white rounded-2xl border border-gray-200 p-5">
        <h2 className="font-semibold text-gray-900 mb-3">Historique des paiements</h2>
        {isLoading ? (
          <p className="text-sm text-gray-400">Chargement…</p>
        ) : (
          <div className="space-y-3">
            {(transactions ?? []).slice(0, 5).map((t: any) => (
              <div key={t.id} className="flex justify-between items-center py-2 border-b border-gray-50 last:border-0">
                <div>
                  <p className="text-sm font-medium">
                    {t.mode_paiement.replace("_", " ")}
                  </p>
                  <p className="text-xs text-gray-400 font-mono">{t.reference_interne}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-bold">{Number(t.montant).toLocaleString("fr-CI")} F</p>
                  <span className={clsx(
                    "text-xs px-2 py-0.5 rounded-full",
                    t.statut === "success" ? "bg-green-100 text-green-700" : "bg-yellow-100 text-yellow-700"
                  )}>
                    {t.statut === "success" ? "Payé" : "En attente"}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* CTA Payer */}
      <a
        href="/payer"
        className="block w-full bg-primary-600 text-white text-center font-semibold py-4 rounded-2xl text-base hover:bg-primary-700 transition-colors"
      >
        Payer maintenant — Mobile Money
      </a>
    </div>
  );
}

function ProgressRow({ label, montant, paye }: { label: string; montant: number; paye: number }) {
  const pct = Math.round((paye / montant) * 100);
  return (
    <div>
      <div className="flex justify-between text-xs text-gray-600 mb-1">
        <span>{label}</span>
        <span>{paye.toLocaleString("fr-CI")} / {montant.toLocaleString("fr-CI")} F</span>
      </div>
      <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
        <div
          className={clsx("h-full rounded-full", pct === 100 ? "bg-green-500" : pct > 0 ? "bg-orange-400" : "bg-gray-200")}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}
