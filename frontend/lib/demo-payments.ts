const KEY = "scolarypay_demo_payments";

export interface DemoPayment {
  id: string;
  eleve_nom: string;
  eleve_prenom: string;
  classe_nom: string;
  parent_nom: string;
  montant: number;
  mode_paiement: string;
  reference_interne: string;
  enregistre_par: string;
  created_at: string;
}

export function getDemoPayments(): DemoPayment[] {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? "[]");
  } catch {
    return [];
  }
}

export function addDemoPayment(p: DemoPayment): void {
  const existing = getDemoPayments();
  localStorage.setItem(KEY, JSON.stringify([p, ...existing]));
}

export function clearDemoPayments(): void {
  localStorage.removeItem(KEY);
}
