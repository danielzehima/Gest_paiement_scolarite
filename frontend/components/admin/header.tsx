"use client";

import { useAuthStore } from "@/lib/store/auth";
import { useRouter } from "next/navigation";

export function AdminHeader() {
  const { user, logout } = useAuthStore();
  const router = useRouter();

  const handleLogout = () => {
    logout();
    router.push("/auth/login");
  };

  return (
    <header className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
      <div className="text-sm text-gray-500">
        Année scolaire : <span className="font-semibold text-gray-900">2025-2026</span>
      </div>
      <div className="flex items-center gap-4">
        <span className="text-sm font-medium text-gray-700">{user?.nom_complet}</span>
        <button
          onClick={handleLogout}
          className="text-sm text-red-600 hover:text-red-700 font-medium"
        >
          Déconnexion
        </button>
      </div>
    </header>
  );
}
