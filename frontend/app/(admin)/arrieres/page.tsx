"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";

interface Arriere {
  id: string;
  montant_du: number;
  montant_paye: number;
  solde: number;
  statut: string;
  created_at: string;
  eleves: {
    nom: string;
    prenoms: string;
    matricule: string | null;
    classes: { nom: string; niveau: string } | null;
  } | null;
  tranches_paiement: {
    nom: string;
    date_echeance: string;
    montant: number;
  } | null;
}

const STATUT_COLORS: Record<string, string> = {
  impaye:  "bg-red-100 text-red-700",
  partiel: "bg-orange-100 text-orange-700",
  solde:   "bg-green-100 text-green-700",
};

const STATUT_LABELS: Record<string, string> = {
  impaye:  "Impayé",
  partiel: "Partiel",
  solde:   "Soldé",
};

export default function ArrieresPage() {
  const [arrieres, setArrieres] = useState<Arriere[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filtreStatut, setFiltreStatut] = useState("impaye");

  const fetchArrieres = async () => {
    setLoading(true);
    setError(null);
    try {
      const resp = await api.get("/arrieres" + (filtreStatut ? `?statut=${filtreStatut}` : ""));
      setArrieres(resp.data);
    } catch {
      setError("Impossible de charger les arriérés. Vérifiez que le serveur backend est démarré.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchArrieres(); }, [filtreStatut]);

  const totalSolde = arrieres.reduce((sum, a) => sum + (a.solde ?? 0), 0);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Arriérés</h1>
          <p className="text-sm text-gray-500 mt-0.5">{arrieres.length} dossier{arrieres.length !== 1 ? "s" : ""}</p>
        </div>
        {arrieres.length > 0 && (
          <div className="text-right">
            <p className="text-xs text-gray-400">Solde total à recouvrer</p>
            <p className="font-bold text-red-600 text-lg">{totalSolde.toLocaleString("fr-CI")} FCFA</p>
          </div>
        )}
      </div>

      {/* Filtres */}
      <div className="flex gap-2">
        {[
          { value: "",        label: "Tous" },
          { value: "impaye",  label: "Impayés" },
          { value: "partiel", label: "Partiels" },
          { value: "solde",   label: "Soldés" },
        ].map(opt => (
          <button
            key={opt.value}
            onClick={() => setFiltreStatut(opt.value)}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
              filtreStatut === opt.value
                ? "bg-orange-500 text-white"
                : "bg-white border border-gray-200 text-gray-600 hover:bg-gray-50"
            }`}
          >
            {opt.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-48 text-gray-400">Chargement…</div>
      ) : error ? (
        <div className="rounded-xl bg-red-50 border border-red-200 p-4 text-red-700 text-sm">{error}</div>
      ) : arrieres.length === 0 ? (
        <div className="rounded-xl bg-gray-50 border border-dashed border-gray-300 p-12 text-center">
          <p className="text-2xl mb-2">✅</p>
          <p className="text-gray-700 font-medium">Aucun arriéré dans cette catégorie</p>
          <p className="text-gray-400 text-xs mt-1">
            {filtreStatut === "impaye" ? "Tous les élèves sont à jour !" : "Aucun résultat pour ce filtre."}
          </p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-100">
                <th className="px-4 py-3 text-left font-medium text-gray-500">Élève</th>
                <th className="px-4 py-3 text-left font-medium text-gray-500">Classe</th>
                <th className="px-4 py-3 text-left font-medium text-gray-500">Tranche</th>
                <th className="px-4 py-3 text-left font-medium text-gray-500">Échéance</th>
                <th className="px-4 py-3 text-right font-medium text-gray-500">Montant dû</th>
                <th className="px-4 py-3 text-right font-medium text-gray-500">Payé</th>
                <th className="px-4 py-3 text-right font-medium text-gray-500">Solde</th>
                <th className="px-4 py-3 text-left font-medium text-gray-500">Statut</th>
              </tr>
            </thead>
            <tbody>
              {arrieres.map((a, i) => {
                const echeance = a.tranches_paiement?.date_echeance
                  ? new Date(a.tranches_paiement.date_echeance)
                  : null;
                const enRetard = echeance && echeance < new Date() && a.statut !== "solde";
                return (
                  <tr key={a.id} className={i % 2 === 0 ? "bg-white" : "bg-gray-50/50"}>
                    <td className="px-4 py-3 font-medium text-gray-900">
                      {a.eleves ? `${a.eleves.nom} ${a.eleves.prenoms}` : "—"}
                    </td>
                    <td className="px-4 py-3 text-gray-600">{a.eleves?.classes?.nom ?? "—"}</td>
                    <td className="px-4 py-3 text-gray-600">{a.tranches_paiement?.nom ?? "—"}</td>
                    <td className="px-4 py-3">
                      <span className={enRetard ? "text-red-600 font-medium" : "text-gray-500"}>
                        {echeance
                          ? echeance.toLocaleDateString("fr-CI", { day: "2-digit", month: "short", year: "numeric" })
                          : "—"}
                        {enRetard && " ⚠️"}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right text-gray-700 whitespace-nowrap">
                      {(a.montant_du ?? 0).toLocaleString("fr-CI")} FCFA
                    </td>
                    <td className="px-4 py-3 text-right text-green-600 whitespace-nowrap">
                      {(a.montant_paye ?? 0).toLocaleString("fr-CI")} FCFA
                    </td>
                    <td className="px-4 py-3 text-right font-bold text-red-600 whitespace-nowrap">
                      {(a.solde ?? 0).toLocaleString("fr-CI")} FCFA
                    </td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium ${STATUT_COLORS[a.statut] ?? "bg-gray-100 text-gray-600"}`}>
                        {STATUT_LABELS[a.statut] ?? a.statut}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
