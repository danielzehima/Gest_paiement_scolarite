"use client";

const DEMO_ARRIERES = [
  { nom: "KONE Mariama", classe: "3ème A", solde: 75000 },
  { nom: "BAMBA Seydou", classe: "CM2 B", solde: 120000 },
  { nom: "OUATTARA Inès", classe: "6ème C", solde: 45000 },
  { nom: "DIABY Moussa",  classe: "5ème A", solde: 90000 },
];

export function AlertesArrieres() {
  return (
    <div className="bg-white rounded-2xl border border-gray-200 p-6 h-full">
      <h2 className="font-semibold text-gray-900 mb-4">
        Arriérés critiques
        <span className="ml-2 bg-red-100 text-red-700 text-xs font-medium px-2 py-0.5 rounded-full">
          {DEMO_ARRIERES.length}
        </span>
      </h2>
      <div className="space-y-3">
        {DEMO_ARRIERES.map((a) => (
          <div key={a.nom} className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0">
            <div>
              <p className="text-sm font-medium text-gray-900">{a.nom}</p>
              <p className="text-xs text-gray-400">{a.classe}</p>
            </div>
            <span className="text-sm font-bold text-red-600">
              {a.solde.toLocaleString("fr-CI")} F
            </span>
          </div>
        ))}
      </div>
      <button className="mt-4 w-full text-sm text-primary-600 hover:text-primary-700 font-medium">
        Voir tous les arriérés →
      </button>
    </div>
  );
}
