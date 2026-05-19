import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

interface User {
  token: string;
  role: string;
  nom_complet: string;
}

interface AuthStore {
  user: User | null;
  _hydrated: boolean;
  setUser: (u: User) => void;
  logout: () => void;
  setHydrated: (v: boolean) => void;
}

export const useAuthStore = create<AuthStore>()(
  persist(
    (set) => ({
      user: null,
      _hydrated: false,
      setUser: (user) => set({ user }),
      logout: () => {
        localStorage.removeItem("token");
        set({ user: null });
      },
      setHydrated: (v) => set({ _hydrated: v }),
    }),
    {
      name: "scolarypay-auth",
      storage: createJSONStorage(() => localStorage),
      partialize: (s) => ({ user: s.user }),
      onRehydrateStorage: () => (state) => {
        state?.setHydrated(true);
      },
    }
  )
);
