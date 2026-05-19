"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { getDemoPayments, type DemoPayment } from "@/lib/demo-payments";

interface Transaction {
  id: string;
  montant: number;
  mode_paiement: string;
  statut: string;
  reference_interne: string;
  telephone_payeur: string | null;
  note: string | null;
  created_at: string;
  eleves: {
    nom: string;
    prenoms: string;
    matricule: string | null;
    classes: { nom: string } | null;
  } | null;
}

const STATUT_COLORS: Record<string, string> = {
  en_attente: "bg-yellow-100 text-yellow-700",
  success:    "bg-green-100 text-green-700",
  echec:      "bg-red-100 text-red-700",
  annule:     "bg-gray-100 text-gray-600",
  rembourse:  "bg-purple-100 text-purple-700",
};

const STATUT_LABELS: Record<string, string> = {
  en_attente: "En attente",
  success:    "Validé",
  echec:      "Échoué",
  annule:     "Annulé",
  rembourse:  "Remboursé",
};

const MODE_LABELS: Record<string, string> = {
  mtn_money:    "MTN Money",
  orange_money: "Orange Money",
  moov_money:   "Moov Money",
  especes:      "Espèces",
  virement:     "Virement",
};

function demoToTransaction(d: DemoPayment): Transaction {
  return {
    id: d.id,
    montant: d.montant,
    mode_paiement: d.mode_paiement,
    statut: "success",
    reference_interne: d.reference_interne,
    telephone_payeur: null,
    note: `Enregistré par : ${d.enregistre_par}`,
    created_at: d.created_at,
    eleves: {
      nom: d.eleve_nom,
      prenoms: d.eleve_prenom,
      matricule: null,
      classes: d.classe_nom ? { nom: d.classe_nom } : null,
    },
  };
}

export default function PaiementsPage() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filtreStatut, setFiltreStatut] = useState("");
  const [hasDemo, setHasDemo] = useState(false);

  const fetchTransactions = async () => {
    setLoading(true);
    setError(null);
    const demo = getDemoPayments().map(demoToTransaction);
    setHasDemo(demo.length > 0);
    try {
      const resp = await api.get("/paiements" + (filtreStatut ? `?statut=${filtreStatut}` : ""));
      const apiData: Transaction[] = resp.data;
      const apiIds = new Set(apiData.map((t) => t.id));
      const demoOnly = demo.filter((d) => !apiIds.has(d.id));
      setTransactions([...demoOnly, ...apiData]);
    } catch {
      if (demo.length > 0) {
        setTransactions(demo);
      } else {
        setError("Impossible de charger les paiements. Vérifiez que le serveur backend est démarré.");
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchTransactions(); }, [filtreStatut]);

  const totalValide = transactions
    .filter(t => t.statut === "success")
    .reduce((sum, t) => sum + t.montant, 0);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Paiements</h1>
          <p className="text-sm text-gray-500 mt-0.5">{transactions.length} transaction{transactions.length !== 1 ? "s" : ""}</p>
        </div>
        {totalValide > 0 && (
          <div className="text-right">
            <p className="text-xs text-gray-400">Total encaissé (filtre actuel)</p>
            <p className="font-bold text-green-600 text-lg">{totalValide.toLocaleString("fr-CI")} FCFA</p>
          </div>
        )}
      </div>

      {hasDemo && (
        <div className="rounded-xl bg-amber-50 border border-amber-200 px-4 py-3 flex items-center gap-2 text-sm text-amber-700">
          <span>🧪</span>
          <span>Les transactions marquées <strong>Démo</strong> proviennent de la simulation. Elles disparaîtront si vous videz le cache du navigateur.</span>
        </div>
      )}

      {/* Filtres */}
      <div>
        <select
          value={filtreStatut}
          onChange={e => setFiltreStatut(e.target.value)}
          className="border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-700 bg-white"
        >
          <option value="">Tous les statuts</option>
          {Object.entries(STATUT_LABELS).map(([k, v]) => (
            <option key={k} value={k}>{v}</option>
          ))}
        </select>
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-48 text-gray-400">Chargement…</div>
      ) : error ? (
        <div className="rounded-xl bg-red-50 border border-red-200 p-4 text-red-700 text-sm">{error}</div>
      ) : transactions.length === 0 ? (
        <div className="rounded-xl bg-gray-50 border border-dashed border-gray-300 p-12 text-center">
          <p className="text-gray-500 text-sm">Aucune transaction enregistrée.</p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-100">
                <th className="px-4 py-3 text-left font-medium text-gray-500">Date</th>
                <th className="px-4 py-3 text-left font-medium text-gray-500">Élève</th>
                <th className="px-4 py-3 text-left font-medium text-gray-500">Classe</th>
                <th className="px-4 py-3 text-right font-medium text-gray-500">Montant</th>
                <th className="px-4 py-3 text-left font-medium text-gray-500">Mode</th>
                <th className="px-4 py-3 text-left font-medium text-gray-500">Statut</th>
                <th className="px-4 py-3 text-left font-medium text-gray-500">Référence</th>
              </tr>
            </thead>
            <tbody>
              {transactions.map((t, i) => (
                <tr key={t.id} className={i % 2 === 0 ? "bg-white" : "bg-gray-50/50"}>
                  <td className="px-4 py-3 text-gray-500 text-xs whitespace-nowrap">
                    {new Date(t.created_at).toLocaleDateString("fr-CI", { day: "2-digit", month: "short", year: "numeric" })}
                  </td>
                  <td className="px-4 py-3 font-medium text-gray-900">
                    {t.eleves ? `${t.eleves.nom} ${t.eleves.prenoms}` : "—"}
                  </td>
                  <td className="px-4 py-3 text-gray-600">{t.eleves?.classes?.nom ?? "—"}</td>
                  <td className="px-4 py-3 text-right font-bold text-gray-800 whitespace-nowrap">
                    {t.montant.toLocaleString("fr-CI")} FCFA
                  </td>
                  <td className="px-4 py-3 text-gray-600">{MODE_LABELS[t.mode_paiement] ?? t.mode_paiement}</td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium ${STATUT_COLORS[t.statut] ?? "bg-gray-100 text-gray-600"}`}>
                      {STATUT_LABELS[t.statut] ?? t.statut}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-gray-400 font-mono text-xs">{t.reference_interne}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
