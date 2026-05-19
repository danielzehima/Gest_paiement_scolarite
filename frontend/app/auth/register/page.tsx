"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import Link from "next/link";
import { api } from "@/lib/api";
import { useAuthStore } from "@/lib/store/auth";

const schema = z.object({
  nom_ecole:    z.string().min(3, "Nom trop court"),
  ville:        z.string().min(2, "Ville requise"),
  prenoms:      z.string().min(2, "Prénom requis"),
  nom:          z.string().min(2, "Nom requis"),
  telephone:    z.string().min(8, "Numéro invalide"),
  email:        z.string().email("Email invalide").optional().or(z.literal("")),
  mot_de_passe: z.string().min(8, "Au moins 8 caractères"),
});

type FormValues = z.infer<typeof schema>;

type Step = 1 | 2;

export default function RegisterPage() {
  const router = useRouter();
  const { setUser } = useAuthStore();
  const [step, setStep] = useState<Step>(1);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const { register, handleSubmit, trigger, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { ville: "Abidjan" },
  });

  const goToStep2 = async () => {
    const ok = await trigger(["nom_ecole", "ville"]);
    if (ok) setStep(2);
  };

  const onSubmit = async (data: FormValues) => {
    setLoading(true);
    setError(null);
    try {
      const resp = await api.post("/auth/register", {
        ...data,
        email: data.email || undefined,
      });
      const { access_token, role, nom_complet } = resp.data;
      setUser({ token: access_token, role, nom_complet });
      localStorage.setItem("token", access_token);
      router.push("/dashboard");
    } catch (err: any) {
      const msg = err?.response?.data?.detail;
      setError(msg ?? "Une erreur est survenue. Réessayez.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen flex items-center justify-center px-4 py-12 relative overflow-hidden"
      style={{ background: "linear-gradient(135deg,#020617 0%,#0f172a 55%,#1e1035 100%)" }}>

      {/* Décors */}
      <div className="absolute inset-0 pointer-events-none" style={{
        backgroundImage: "radial-gradient(circle at 1px 1px, rgba(148,163,184,0.07) 1px, transparent 0)",
        backgroundSize: "36px 36px",
      }} />
      <div className="absolute top-20 right-20 w-72 h-72 rounded-full blur-3xl opacity-20 pointer-events-none"
        style={{ background: "radial-gradient(circle,#f97316,transparent)" }} />

      <div className="relative w-full max-w-md">

        {/* Card */}
        <div className="rounded-3xl p-8 md:p-10"
          style={{
            background: "rgba(15,23,42,0.85)",
            border: "1px solid rgba(255,255,255,0.1)",
            backdropFilter: "blur(20px)",
            boxShadow: "0 25px 60px rgba(0,0,0,0.5)",
          }}>

          {/* Logo + titre */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl font-black text-white text-2xl mb-4"
              style={{ background: "linear-gradient(135deg,#f97316,#ea580c)", boxShadow: "0 8px 20px rgba(249,115,22,0.4)" }}>
              S
            </div>
            <h1 className="text-2xl font-extrabold text-white">Créer votre école</h1>
            <p className="text-sm mt-1" style={{ color: "#64748b" }}>Essai gratuit 30 jours — sans carte bancaire</p>
          </div>

          {/* Indicateur d'étapes */}
          <div className="flex items-center gap-3 mb-8">
            {([1, 2] as Step[]).map((s) => (
              <div key={s} className="flex-1 h-1 rounded-full transition-all duration-300"
                style={{ background: step >= s ? "#f97316" : "rgba(255,255,255,0.1)" }} />
            ))}
          </div>

          <form onSubmit={handleSubmit(onSubmit)}>

            {/* ── ÉTAPE 1 : Votre école ─────────────────────── */}
            {step === 1 && (
              <div className="space-y-5">
                <p className="text-sm font-semibold" style={{ color: "#fb923c" }}>
                  Étape 1 — Votre établissement
                </p>

                <div>
                  <label className="block text-sm font-medium mb-2" style={{ color: "#94a3b8" }}>
                    Nom de l'école *
                  </label>
                  <input
                    placeholder="ex : Collège Sainte-Marie"
                    className="w-full rounded-xl px-4 py-3 text-sm text-white placeholder-slate-600 outline-none transition-all"
                    style={{ background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.12)" }}
                    onFocus={e => (e.currentTarget.style.borderColor = "rgba(249,115,22,0.6)")}
                    onBlur={e  => (e.currentTarget.style.borderColor = "rgba(255,255,255,0.12)")}
                    {...register("nom_ecole")}
                  />
                  {errors.nom_ecole && <p className="text-red-400 text-xs mt-1.5">{errors.nom_ecole.message}</p>}
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2" style={{ color: "#94a3b8" }}>
                    Ville *
                  </label>
                  <input
                    placeholder="Abidjan"
                    className="w-full rounded-xl px-4 py-3 text-sm text-white placeholder-slate-600 outline-none transition-all"
                    style={{ background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.12)" }}
                    onFocus={e => (e.currentTarget.style.borderColor = "rgba(249,115,22,0.6)")}
                    onBlur={e  => (e.currentTarget.style.borderColor = "rgba(255,255,255,0.12)")}
                    {...register("ville")}
                  />
                  {errors.ville && <p className="text-red-400 text-xs mt-1.5">{errors.ville.message}</p>}
                </div>

                <button type="button" onClick={goToStep2}
                  className="w-full text-white font-bold py-3.5 rounded-xl transition-all mt-2"
                  style={{ background: "linear-gradient(135deg,#f97316,#ea580c)", boxShadow: "0 8px 20px rgba(249,115,22,0.35)" }}
                  onMouseEnter={e => { (e.currentTarget as HTMLElement).style.boxShadow = "0 12px 30px rgba(249,115,22,0.55)" }}
                  onMouseLeave={e => { (e.currentTarget as HTMLElement).style.boxShadow = "0 8px 20px rgba(249,115,22,0.35)" }}>
                  Suivant →
                </button>
              </div>
            )}

            {/* ── ÉTAPE 2 : Compte directeur ─────────────────── */}
            {step === 2 && (
              <div className="space-y-4">
                <p className="text-sm font-semibold" style={{ color: "#fb923c" }}>
                  Étape 2 — Votre compte directeur
                </p>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium mb-1.5" style={{ color: "#94a3b8" }}>Prénom *</label>
                    <input
                      placeholder="Konan"
                      className="w-full rounded-xl px-3 py-3 text-sm text-white placeholder-slate-600 outline-none transition-all"
                      style={{ background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.12)" }}
                      onFocus={e => (e.currentTarget.style.borderColor = "rgba(249,115,22,0.6)")}
                      onBlur={e  => (e.currentTarget.style.borderColor = "rgba(255,255,255,0.12)")}
                      {...register("prenoms")}
                    />
                    {errors.prenoms && <p className="text-red-400 text-xs mt-1">{errors.prenoms.message}</p>}
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1.5" style={{ color: "#94a3b8" }}>Nom *</label>
                    <input
                      placeholder="KONE"
                      className="w-full rounded-xl px-3 py-3 text-sm text-white placeholder-slate-600 outline-none transition-all"
                      style={{ background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.12)" }}
                      onFocus={e => (e.currentTarget.style.borderColor = "rgba(249,115,22,0.6)")}
                      onBlur={e  => (e.currentTarget.style.borderColor = "rgba(255,255,255,0.12)")}
                      {...register("nom")}
                    />
                    {errors.nom && <p className="text-red-400 text-xs mt-1">{errors.nom.message}</p>}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1.5" style={{ color: "#94a3b8" }}>Téléphone *</label>
                  <input
                    type="tel"
                    placeholder="+225 07 00 00 00"
                    className="w-full rounded-xl px-4 py-3 text-sm text-white placeholder-slate-600 outline-none transition-all"
                    style={{ background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.12)" }}
                    onFocus={e => (e.currentTarget.style.borderColor = "rgba(249,115,22,0.6)")}
                    onBlur={e  => (e.currentTarget.style.borderColor = "rgba(255,255,255,0.12)")}
                    {...register("telephone")}
                  />
                  {errors.telephone && <p className="text-red-400 text-xs mt-1">{errors.telephone.message}</p>}
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1.5" style={{ color: "#94a3b8" }}>Email (optionnel)</label>
                  <input
                    type="email"
                    placeholder="directeur@monecole.ci"
                    className="w-full rounded-xl px-4 py-3 text-sm text-white placeholder-slate-600 outline-none transition-all"
                    style={{ background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.12)" }}
                    onFocus={e => (e.currentTarget.style.borderColor = "rgba(249,115,22,0.6)")}
                    onBlur={e  => (e.currentTarget.style.borderColor = "rgba(255,255,255,0.12)")}
                    {...register("email")}
                  />
                  {errors.email && <p className="text-red-400 text-xs mt-1">{errors.email.message}</p>}
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1.5" style={{ color: "#94a3b8" }}>Mot de passe *</label>
                  <input
                    type="password"
                    placeholder="Au moins 8 caractères"
                    className="w-full rounded-xl px-4 py-3 text-sm text-white placeholder-slate-600 outline-none transition-all"
                    style={{ background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.12)" }}
                    onFocus={e => (e.currentTarget.style.borderColor = "rgba(249,115,22,0.6)")}
                    onBlur={e  => (e.currentTarget.style.borderColor = "rgba(255,255,255,0.12)")}
                    {...register("mot_de_passe")}
                  />
                  {errors.mot_de_passe && <p className="text-red-400 text-xs mt-1">{errors.mot_de_passe.message}</p>}
                </div>

                {error && (
                  <div className="rounded-xl px-4 py-3 text-sm text-red-300"
                    style={{ background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.2)" }}>
                    {error}
                  </div>
                )}

                <div className="flex gap-3 pt-1">
                  <button type="button" onClick={() => setStep(1)}
                    className="flex-1 font-semibold py-3.5 rounded-xl transition-all text-sm"
                    style={{ background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.12)", color: "#94a3b8" }}>
                    ← Retour
                  </button>
                  <button type="submit" disabled={loading}
                    className="flex-[2] text-white font-bold py-3.5 rounded-xl transition-all disabled:opacity-50"
                    style={{ background: "linear-gradient(135deg,#f97316,#ea580c)", boxShadow: "0 8px 20px rgba(249,115,22,0.35)" }}>
                    {loading ? "Création en cours…" : "Créer mon école"}
                  </button>
                </div>
              </div>
            )}
          </form>

          {/* Lien connexion */}
          <p className="text-center text-sm mt-6" style={{ color: "#475569" }}>
            Déjà un compte ?{" "}
            <Link href="/auth/login"
              className="font-semibold"
              style={{ color: "#fb923c" }}
              onMouseEnter={e => (e.currentTarget.style.color = "#fdba74")}
              onMouseLeave={e => (e.currentTarget.style.color = "#fb923c")}>
              Se connecter
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
}
