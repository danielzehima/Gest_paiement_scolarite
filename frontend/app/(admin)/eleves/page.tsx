"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";

interface Classe {
  id: string;
  nom: string;
  niveau: string;
}

interface Eleve {
  id: string;
  matricule: string | null;
  nom: string;
  prenoms: string;
  sexe: string | null;
  statut: string;
  classe_id: string;
  classes: { nom: string; niveau: string } | null;
}

const STATUT_COLORS: Record<string, string> = {
  actif:     "bg-green-100 text-green-700",
  transfere: "bg-yellow-100 text-yellow-700",
  exclu:     "bg-red-100 text-red-700",
  diplome:   "bg-blue-100 text-blue-700",
};

export default function ElevesPage() {
  const [eleves, setEleves] = useState<Eleve[]>([]);
  const [classes, setClasses] = useState<Classe[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [filtreClasse, setFiltreClasse] = useState("");
  const [form, setForm] = useState({
    classe_id: "", nom: "", prenoms: "", matricule: "", sexe: "", date_naissance: "",
  });

  const fetchAll = async () => {
    setLoading(true);
    setError(null);
    try {
      const [elevesResp, classesResp] = await Promise.all([
        api.get("/eleves" + (filtreClasse ? `?classe_id=${filtreClasse}` : "")),
        api.get("/classes"),
      ]);
      setEleves(elevesResp.data);
      setClasses(classesResp.data);
    } catch {
      setError("Impossible de charger les données. Vérifiez que le serveur backend est démarré.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchAll(); }, [filtreClasse]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const body: Record<string, string> = {
        classe_id: form.classe_id,
        nom: form.nom.toUpperCase(),
        prenoms: form.prenoms,
      };
      if (form.matricule) body.matricule = form.matricule;
      if (form.sexe) body.sexe = form.sexe;
      if (form.date_naissance) body.date_naissance = form.date_naissance;

      await api.post("/eleves", body);
      setShowModal(false);
      setForm({ classe_id: "", nom: "", prenoms: "", matricule: "", sexe: "", date_naissance: "" });
      await fetchAll();
    } catch (err: any) {
      alert(err?.response?.data?.detail ?? "Erreur lors de l'enregistrement");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* En-tête */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Élèves</h1>
          <p className="text-sm text-gray-500 mt-0.5">{eleves.length} élève{eleves.length !== 1 ? "s" : ""} enregistré{eleves.length !== 1 ? "s" : ""}</p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="bg-orange-500 hover:bg-orange-600 text-white font-semibold px-4 py-2 rounded-xl text-sm transition-colors"
        >
          + Ajouter un élève
        </button>
      </div>

      {/* Filtre classes */}
      <div className="flex gap-3">
        <select
          value={filtreClasse}
          onChange={e => setFiltreClasse(e.target.value)}
          className="border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-700 bg-white"
        >
          <option value="">Toutes les classes</option>
          {classes.map(c => (
            <option key={c.id} value={c.id}>{c.nom} — {c.niveau}</option>
          ))}
        </select>
      </div>

      {/* Contenu */}
      {loading ? (
        <div className="flex items-center justify-center h-48 text-gray-400">Chargement…</div>
      ) : error ? (
        <div className="rounded-xl bg-red-50 border border-red-200 p-4 text-red-700 text-sm">{error}</div>
      ) : eleves.length === 0 ? (
        <div className="rounded-xl bg-gray-50 border border-dashed border-gray-300 p-12 text-center">
          <p className="text-gray-500 text-sm">Aucun élève enregistré.</p>
          <button onClick={() => setShowModal(true)} className="mt-3 text-orange-500 font-semibold text-sm hover:underline">
            Ajouter le premier élève →
          </button>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-100">
                <th className="px-4 py-3 text-left font-medium text-gray-500">Matricule</th>
                <th className="px-4 py-3 text-left font-medium text-gray-500">Nom complet</th>
                <th className="px-4 py-3 text-left font-medium text-gray-500">Classe</th>
                <th className="px-4 py-3 text-left font-medium text-gray-500">Sexe</th>
                <th className="px-4 py-3 text-left font-medium text-gray-500">Statut</th>
              </tr>
            </thead>
            <tbody>
              {eleves.map((e, i) => (
                <tr key={e.id} className={i % 2 === 0 ? "bg-white" : "bg-gray-50/50"}>
                  <td className="px-4 py-3 text-gray-500 font-mono text-xs">{e.matricule ?? "—"}</td>
                  <td className="px-4 py-3 font-medium text-gray-900">{e.nom} {e.prenoms}</td>
                  <td className="px-4 py-3 text-gray-600">{e.classes?.nom ?? "—"}</td>
                  <td className="px-4 py-3 text-gray-600">{e.sexe === "M" ? "Masculin" : e.sexe === "F" ? "Féminin" : "—"}</td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium ${STATUT_COLORS[e.statut] ?? "bg-gray-100 text-gray-600"}`}>
                      {e.statut}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Modal ajout élève */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6">
            <h2 className="text-lg font-bold text-gray-900 mb-4">Ajouter un élève</h2>
            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Classe *</label>
                <select
                  required
                  value={form.classe_id}
                  onChange={e => setForm(f => ({ ...f, classe_id: e.target.value }))}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm"
                >
                  <option value="">Sélectionner une classe</option>
                  {classes.map(c => (
                    <option key={c.id} value={c.id}>{c.nom} — {c.niveau}</option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Nom *</label>
                  <input
                    required
                    placeholder="KONAN"
                    value={form.nom}
                    onChange={e => setForm(f => ({ ...f, nom: e.target.value }))}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Prénom(s) *</label>
                  <input
                    required
                    placeholder="Amani"
                    value={form.prenoms}
                    onChange={e => setForm(f => ({ ...f, prenoms: e.target.value }))}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Matricule</label>
                  <input
                    placeholder="SCO-2024-001"
                    value={form.matricule}
                    onChange={e => setForm(f => ({ ...f, matricule: e.target.value }))}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Sexe</label>
                  <select
                    value={form.sexe}
                    onChange={e => setForm(f => ({ ...f, sexe: e.target.value }))}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm"
                  >
                    <option value="">—</option>
                    <option value="M">Masculin</option>
                    <option value="F">Féminin</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Date de naissance</label>
                <input
                  type="date"
                  value={form.date_naissance}
                  onChange={e => setForm(f => ({ ...f, date_naissance: e.target.value }))}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm"
                />
              </div>
              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="flex-1 border border-gray-200 text-gray-600 font-semibold py-2.5 rounded-xl text-sm hover:bg-gray-50 transition-colors"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="flex-[2] bg-orange-500 hover:bg-orange-600 text-white font-semibold py-2.5 rounded-xl text-sm transition-colors disabled:opacity-50"
                >
                  {saving ? "Enregistrement…" : "Enregistrer"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
