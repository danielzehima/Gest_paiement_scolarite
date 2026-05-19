import { clsx } from "clsx";

type Color = "green" | "blue" | "orange" | "red";

const colorMap: Record<Color, string> = {
  green:  "bg-green-50  border-green-200  text-green-700",
  blue:   "bg-blue-50   border-blue-200   text-blue-700",
  orange: "bg-orange-50 border-orange-200 text-orange-700",
  red:    "bg-red-50    border-red-200    text-red-700",
};

interface StatCardProps {
  titre: string;
  valeur: string;
  tendance: string;
  couleur: Color;
  icone: string;
}

export function StatCard({ titre, valeur, tendance, couleur, icone }: StatCardProps) {
  return (
    <div className={clsx("rounded-2xl border p-5", colorMap[couleur])}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-medium uppercase tracking-wide opacity-70">{titre}</p>
          <p className="text-2xl font-bold mt-1">{valeur}</p>
          <p className="text-xs mt-1 opacity-60">{tendance}</p>
        </div>
        <span className="text-3xl">{icone}</span>
      </div>
    </div>
  );
}
