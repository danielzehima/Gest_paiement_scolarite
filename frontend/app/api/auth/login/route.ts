import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { getSupabase } from "@/lib/supabase-server";
import { createToken } from "@/lib/jwt-server";

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { telephone, mot_de_passe } = body;

  if (!telephone || !mot_de_passe) {
    return NextResponse.json({ detail: "Téléphone et mot de passe requis" }, { status: 400 });
  }

  const sb = getSupabase();
  const { data: user } = await sb
    .from("utilisateurs")
    .select("*")
    .eq("telephone", telephone.replace(/\s/g, ""))
    .eq("est_actif", true)
    .maybeSingle();

  if (!user) {
    return NextResponse.json({ detail: "Téléphone ou mot de passe incorrect" }, { status: 401 });
  }

  const valid = await bcrypt.compare(mot_de_passe, user.mot_de_passe);
  if (!valid) {
    return NextResponse.json({ detail: "Téléphone ou mot de passe incorrect" }, { status: 401 });
  }

  const token = await createToken({
    sub: user.id,
    role: user.role,
    ecole_id: user.ecole_id,
  });

  return NextResponse.json({
    access_token: token,
    token_type: "bearer",
    role: user.role,
    nom_complet: `${user.prenoms} ${user.nom}`,
  });
}
