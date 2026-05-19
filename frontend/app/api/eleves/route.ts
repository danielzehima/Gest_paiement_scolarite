import { NextRequest, NextResponse } from "next/server";
import { getSupabase } from "@/lib/supabase-server";
import { getCurrentUser, unauthorized } from "@/lib/auth-server";

export async function GET(req: NextRequest) {
  const user = await getCurrentUser(req);
  if (!user) return unauthorized();

  const { searchParams } = new URL(req.url);
  const classe_id = searchParams.get("classe_id");
  const statut = searchParams.get("statut");

  const sb = getSupabase();
  let query = sb
    .from("eleves")
    .select("*, classes(nom, niveau)")
    .eq("ecole_id", user.ecole_id)
    .order("nom");

  if (classe_id) query = query.eq("classe_id", classe_id);
  if (statut) query = query.eq("statut", statut);

  const { data, error } = await query;
  if (error) return NextResponse.json({ detail: error.message }, { status: 500 });
  return NextResponse.json(data);
}

export async function POST(req: NextRequest) {
  const user = await getCurrentUser(req);
  if (!user) return unauthorized();

  const body = await req.json();
  const { classe_id, nom, prenoms, matricule, sexe, date_naissance } = body;

  if (!classe_id || !nom || !prenoms) {
    return NextResponse.json({ detail: "Classe, nom et prénom(s) requis" }, { status: 400 });
  }

  const sb = getSupabase();
  const insert: Record<string, unknown> = {
    ecole_id: user.ecole_id,
    classe_id,
    nom: nom.toUpperCase(),
    prenoms,
  };
  if (matricule) insert.matricule = matricule;
  if (sexe) insert.sexe = sexe;
  if (date_naissance) insert.date_naissance = date_naissance;

  const { data, error } = await sb.from("eleves").insert(insert).select("*, classes(nom, niveau)").single();

  if (error) {
    if (error.code === "23505") {
      return NextResponse.json({ detail: "Ce matricule existe déjà" }, { status: 400 });
    }
    return NextResponse.json({ detail: error.message }, { status: 500 });
  }
  return NextResponse.json(data, { status: 201 });
}
