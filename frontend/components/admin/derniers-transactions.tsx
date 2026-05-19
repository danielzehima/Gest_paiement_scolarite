"use client";

import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { clsx } from "clsx";

const STATUT_STYLE: Record<string, string> = {
  success:    "bg-green-100 text-green-700",
  en_attente: "bg-yellow-100 text-yellow-700",
  echec:      "bg-red-100 text-red-700",
};

export function DerniersTransactions() {
  const { data, isLoading } = useQuery({
    queryKey: ["transactions"],
    queryFn: () => api.get("/paiements/").then((r) => r.data),
  });

  return (
    <div className="bg-white rounded-2xl border border-gray-200 p-6">
      <h2 className="font-semibold text-gray-900 mb-4">Dernières transactions</h2>
      {isLoading ? (
        <p className="text-sm text-gray-400">Chargement…</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-gray-500 border-b">
                <th className="pb-2 font-medium">Référence</th>
                <th className="pb-2 font-medium">Mode</th>
                <th className="pb-2 font-medium">Montant</th>
                <th className="pb-2 font-medium">Statut</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {(data ?? []).slice(0, 10).map((t: any) => (
                <tr key={t.id}>
                  <td className="py-2 font-mono text-xs text-gray-600">{t.reference_interne}</td>
                  <td className="py-2 capitalize">{t.mode_paiement.replace("_", " ")}</td>
                  <td className="py-2 font-semibold">
                    {Number(t.montant).toLocaleString("fr-CI")} F
                  </td>
                  <td className="py-2">
                    <span
                      className={clsx(
                        "px-2 py-0.5 rounded-full text-xs font-medium",
                        STATUT_STYLE[t.statut] ?? "bg-gray-100 text-gray-600"
                      )}
                    >
                      {t.statut}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
