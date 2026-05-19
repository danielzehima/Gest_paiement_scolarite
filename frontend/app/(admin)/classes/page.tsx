"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";

interface Classe {
  id: string;
  nom: string;
  niveau: string;
  annee_scolaire: string;
  montant_scolarite: number;
}

const NIVEAUX = ["Maternelle", "Primaire", "Collège", "Lycée", "Technique"];

export default function ClassesPage() {
  const [classes, setClasses] = useState<Classe[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    nom: "", niveau: "Primaire", annee_scolaire: "2024-2025", montant_scolarite: "",
  });

  const fetchClasses = async () => {
    setLoading(true);
    setError(null);
    try {
      const resp = await api.get("/classes");
      setClasses(resp.data);
    } catch {
      setError("Impossible de charger les classes. Vérifiez que le serveur backend est démarré.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchClasses(); }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.post("/classes", {
        nom: form.nom,
        niveau: form.niveau,
        annee_scolaire: form.annee_scolaire,
        montant_scolarite: parseInt(form.montant_scolarite || "0"),
      });
      setShowModal(false);
      setForm({ nom: "", niveau: "Primaire", annee_scolaire: "2024-2025", montant_scolarite: "" });
      await fetchClasses();
    } catch (err: any) {
      alert(err?.response?.data?.detail ?? "Erreur lors de l'enregistrement");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Classes</h1>
          <p className="text-sm text-gray-500 mt-0.5">{classes.length} classe{classes.length !== 1 ? "s" : ""}</p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="bg-orange-500 hover:bg-orange-600 text-white font-semibold px-4 py-2 rounded-xl text-sm transition-colors"
        >
          + Ajouter une classe
        </button>
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-48 text-gray-400">Chargement…</div>
      ) : error ? (
        <div className="rounded-xl bg-red-50 border border-red-200 p-4 text-red-700 text-sm">{error}</div>
      ) : classes.length === 0 ? (
        <div className="rounded-xl bg-gray-50 border border-dashed border-gray-300 p-12 text-center">
          <p className="text-gray-500 text-sm">Aucune classe créée.</p>
          <p className="text-gray-400 text-xs mt-1">Commencez par créer vos classes avant d'ajouter des élèves.</p>
          <button onClick={() => setShowModal(true)} className="mt-3 text-orange-500 font-semibold text-sm hover:underline">
            Créer la première classe →
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {classes.map(c => (
            <div key={c.id} className="bg-white rounded-2xl border border-gray-200 p-5">
              <div className="flex items-start justify-between">
                <div>
                  <p className="font-bold text-gray-900 text-lg">{c.nom}</p>
                  <p className="text-sm text-gray-500">{c.niveau} · {c.annee_scolaire}</p>
                </div>
                <div className="w-10 h-10 rounded-xl bg-orange-50 flex items-center justify-center text-orange-500 text-xl">🏫</div>
              </div>
              <div className="mt-4 pt-4 border-t border-gray-100">
                <p className="text-xs text-gray-400">Frais de scolarité</p>
                <p className="font-bold text-gray-800 text-lg mt-0.5">
                  {c.montant_scolarite.toLocaleString("fr-CI")} FCFA
                </p>
              </div>
            </div>
          ))}
        </div>
      )}

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6">
            <h2 className="text-lg font-bold text-gray-900 mb-4">Ajouter une classe</h2>
            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Nom de la classe *</label>
                <input
                  required
                  placeholder="ex : CM2-A, 6ème, Terminale D"
                  value={form.nom}
                  onChange={e => setForm(f => ({ ...f, nom: e.target.value }))}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Niveau *</label>
                  <select
                    required
                    value={form.niveau}
                    onChange={e => setForm(f => ({ ...f, niveau: e.target.value }))}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm"
                  >
                    {NIVEAUX.map(n => <option key={n} value={n}>{n}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Année scolaire *</label>
                  <input
                    required
                    placeholder="2024-2025"
                    value={form.annee_scolaire}
                    onChange={e => setForm(f => ({ ...f, annee_scolaire: e.target.value }))}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Montant scolarité (FCFA)</label>
                <input
                  type="number"
                  min="0"
                  placeholder="150000"
                  value={form.montant_scolarite}
                  onChange={e => setForm(f => ({ ...f, montant_scolarite: e.target.value }))}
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
                  {saving ? "Enregistrement…" : "Créer la classe"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
