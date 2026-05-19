import { StatCard } from "@/components/admin/stat-card";
import { PaiementsChart } from "@/components/admin/paiements-chart";
import { DerniersTransactions } from "@/components/admin/derniers-transactions";
import { AlertesArrieres } from "@/components/admin/alertes-arrieres";

export default function DashboardPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Tableau de bord</h1>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          titre="Encaissements du jour"
          valeur="485 000 FCFA"
          tendance="+12%"
          couleur="green"
          icone="💰"
        />
        <StatCard
          titre="Élèves à jour"
          valeur="312 / 450"
          tendance="69%"
          couleur="blue"
          icone="✅"
        />
        <StatCard
          titre="Arriérés en cours"
          valeur="138"
          tendance="-5 ce mois"
          couleur="orange"
          icone="⚠️"
        />
        <StatCard
          titre="Transactions échouées"
          valeur="3"
          tendance="Aujourd'hui"
          couleur="red"
          icone="❌"
        />
      </div>

      {/* Graphique + Liste */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2">
          <PaiementsChart />
        </div>
        <div>
          <AlertesArrieres />
        </div>
      </div>

      <DerniersTransactions />
    </div>
  );
}
