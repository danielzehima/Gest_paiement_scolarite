"use client";

import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

const DEMO_DATA = [
  { mois: "Jan", montant: 1200000 },
  { mois: "Fév", montant: 980000 },
  { mois: "Mar", montant: 1450000 },
  { mois: "Avr", montant: 870000 },
  { mois: "Mai", montant: 1100000 },
  { mois: "Jun", montant: 760000 },
];

const formatFCFA = (v: number) =>
  new Intl.NumberFormat("fr-CI", { maximumFractionDigits: 0 }).format(v) + " F";

export function PaiementsChart() {
  return (
    <div className="bg-white rounded-2xl border border-gray-200 p-6">
      <h2 className="font-semibold text-gray-900 mb-4">Encaissements mensuels (FCFA)</h2>
      <ResponsiveContainer width="100%" height={240}>
        <AreaChart data={DEMO_DATA}>
          <defs>
            <linearGradient id="colorMontant" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#16a34a" stopOpacity={0.2} />
              <stop offset="95%" stopColor="#16a34a" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#f0fdf4" />
          <XAxis dataKey="mois" tick={{ fontSize: 12 }} />
          <YAxis tickFormatter={(v) => `${v / 1000}k`} tick={{ fontSize: 12 }} />
          <Tooltip formatter={(v: number) => formatFCFA(v)} />
          <Area
            type="monotone"
            dataKey="montant"
            stroke="#16a34a"
            strokeWidth={2}
            fill="url(#colorMontant)"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
