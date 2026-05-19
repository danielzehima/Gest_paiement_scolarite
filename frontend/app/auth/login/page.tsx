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
  telephone: z.string().min(8, "Numéro invalide"),
  mot_de_passe: z.string().min(6, "Mot de passe trop court"),
});

type FormValues = z.infer<typeof schema>;

export default function LoginPage() {
  const router = useRouter();
  const { setUser } = useAuthStore();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(schema),
  });

  const onSubmit = async (data: FormValues) => {
    setLoading(true);
    setError(null);
    try {
      const resp = await api.post("/auth/login", data);
      const { access_token, role, nom_complet } = resp.data;
      setUser({ token: access_token, role, nom_complet });
      localStorage.setItem("token", access_token);
      router.push(role === "parent" ? "/mon-compte" : "/dashboard");
    } catch {
      setError("Téléphone ou mot de passe incorrect.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen flex items-center justify-center px-4 relative overflow-hidden"
      style={{ background: "linear-gradient(135deg,#020617 0%,#0f172a 55%,#1e1035 100%)" }}>

      {/* Décors */}
      <div className="absolute inset-0 pointer-events-none" style={{
        backgroundImage: "radial-gradient(circle at 1px 1px, rgba(148,163,184,0.07) 1px, transparent 0)",
        backgroundSize: "36px 36px",
      }} />
      <div className="absolute top-20 right-20 w-72 h-72 rounded-full blur-3xl opacity-20 pointer-events-none"
        style={{ background: "radial-gradient(circle,#f97316,transparent)" }} />
      <div className="absolute bottom-20 left-10 w-56 h-56 rounded-full blur-3xl opacity-10 pointer-events-none"
        style={{ background: "radial-gradient(circle,#6366f1,transparent)" }} />

      <div className="relative w-full max-w-md">

        {/* Card */}
        <div className="rounded-3xl p-8 md:p-10"
          style={{
            background: "rgba(15,23,42,0.85)",
            border: "1px solid rgba(255,255,255,0.1)",
            backdropFilter: "blur(20px)",
            boxShadow: "0 25px 60px rgba(0,0,0,0.5)",
          }}>

          {/* Logo */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl font-black text-white text-2xl mb-4"
              style={{ background: "linear-gradient(135deg,#f97316,#ea580c)", boxShadow: "0 8px 20px rgba(249,115,22,0.4)" }}>
              S
            </div>
            <h1 className="text-2xl font-extrabold text-white">ScolarPay CI</h1>
            <p className="text-sm mt-1" style={{ color: "#64748b" }}>Connexion à votre espace</p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">

            {/* Téléphone */}
            <div>
              <label className="block text-sm font-medium mb-2" style={{ color: "#94a3b8" }}>
                Numéro de téléphone
              </label>
              <input
                type="tel"
                placeholder="+225 07 00 00 00"
                className="w-full rounded-xl px-4 py-3 text-sm text-white placeholder-slate-600 outline-none transition-all"
                style={{
                  background: "rgba(255,255,255,0.06)",
                  border: "1px solid rgba(255,255,255,0.12)",
                }}
                onFocus={e => (e.currentTarget.style.borderColor = "rgba(249,115,22,0.6)")}
                onBlur={e  => (e.currentTarget.style.borderColor = "rgba(255,255,255,0.12)")}
                {...register("telephone")}
              />
              {errors.telephone && (
                <p className="text-red-400 text-xs mt-1.5">{errors.telephone.message}</p>
              )}
            </div>

            {/* Mot de passe */}
            <div>
              <label className="block text-sm font-medium mb-2" style={{ color: "#94a3b8" }}>
                Mot de passe
              </label>
              <input
                type="password"
                placeholder="••••••••"
                className="w-full rounded-xl px-4 py-3 text-sm text-white placeholder-slate-600 outline-none transition-all"
                style={{
                  background: "rgba(255,255,255,0.06)",
                  border: "1px solid rgba(255,255,255,0.12)",
                }}
                onFocus={e => (e.currentTarget.style.borderColor = "rgba(249,115,22,0.6)")}
                onBlur={e  => (e.currentTarget.style.borderColor = "rgba(255,255,255,0.12)")}
                {...register("mot_de_passe")}
              />
              {errors.mot_de_passe && (
                <p className="text-red-400 text-xs mt-1.5">{errors.mot_de_passe.message}</p>
              )}
            </div>

            {/* Erreur serveur */}
            {error && (
              <div className="rounded-xl px-4 py-3 text-sm text-red-300"
                style={{ background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.2)" }}>
                {error}
              </div>
            )}

            {/* Bouton submit */}
            <button
              type="submit"
              disabled={loading}
              className="w-full text-white font-bold py-3.5 rounded-xl transition-all disabled:opacity-50"
              style={{ background: "linear-gradient(135deg,#f97316,#ea580c)", boxShadow: "0 8px 20px rgba(249,115,22,0.35)" }}
              onMouseEnter={e => { if (!loading) (e.currentTarget as HTMLElement).style.boxShadow = "0 12px 30px rgba(249,115,22,0.55)" }}
              onMouseLeave={e => { (e.currentTarget as HTMLElement).style.boxShadow = "0 8px 20px rgba(249,115,22,0.35)" }}>
              {loading ? "Connexion en cours…" : "Se connecter"}
            </button>
          </form>

          {/* Lien inscription */}
          <p className="text-center text-sm mt-6" style={{ color: "#475569" }}>
            Pas encore de compte ?{" "}
            <Link href="/auth/register"
              className="font-semibold transition-colors"
              style={{ color: "#fb923c" }}
              onMouseEnter={e => (e.currentTarget.style.color = "#fdba74")}
              onMouseLeave={e => (e.currentTarget.style.color = "#fb923c")}>
              Créer votre école
            </Link>
          </p>

          {/* Retour landing */}
          <p className="text-center text-xs mt-4" style={{ color: "#334155" }}>
            <Link href="/"
              className="transition-colors hover:text-slate-400"
              style={{ color: "#334155" }}>
              ← Retour à l'accueil
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
}
