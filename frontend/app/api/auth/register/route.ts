import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { getSupabase } from "@/lib/supabase-server";
import { createToken } from "@/lib/jwt-server";

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { nom_ecole, ville, nom, prenoms, telephone, email, mot_de_passe } = body;

  if (!nom_ecole || !nom || !prenoms || !telephone || !mot_de_passe) {
    return NextResponse.json({ detail: "Tous les champs obligatoires doivent être remplis" }, { status: 400 });
  }
  if (mot_de_passe.length < 8) {
    return NextResponse.json({ detail: "Le mot de passe doit contenir au moins 8 caractères" }, { status: 400 });
  }

  const tel = telephone.replace(/\s/g, "");
  const sb = getSupabase();

  const { data: existing } = await sb
    .from("utilisateurs")
    .select("id")
    .eq("telephone", tel)
    .maybeSingle();

  if (existing) {
    return NextResponse.json(
      { detail: "Ce numéro de téléphone est déjà associé à un compte" },
      { status: 400 }
    );
  }

  const { data: ecole, error: ecoleErr } = await sb
    .from("ecoles")
    .insert({ nom: nom_ecole, ville: ville ?? "Abidjan", telephone: tel, email: email || null })
    .select()
    .single();

  if (ecoleErr || !ecole) {
    return NextResponse.json({ detail: "Erreur lors de la création de l'école" }, { status: 500 });
  }

  const hashed = await bcrypt.hash(mot_de_passe, 12);

  const { data: user, error: userErr } = await sb
    .from("utilisateurs")
    .insert({
      ecole_id: ecole.id,
      nom: nom.toUpperCase(),
      prenoms,
      telephone: tel,
      email: email || null,
      role: "admin",
      mot_de_passe: hashed,
    })
    .select()
    .single();

  if (userErr || !user) {
    return NextResponse.json({ detail: "Erreur lors de la création du compte" }, { status: 500 });
  }

  const token = await createToken({
    sub: user.id,
    role: user.role,
    ecole_id: user.ecole_id,
  });

  return NextResponse.json(
    { access_token: token, token_type: "bearer", role: user.role, nom_complet: `${user.prenoms} ${user.nom}` },
    { status: 201 }
  );
}
