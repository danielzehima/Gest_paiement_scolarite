import { NextRequest, NextResponse } from "next/server";
import { getSupabase } from "@/lib/supabase-server";
import { getCurrentUser, unauthorized } from "@/lib/auth-server";

export async function GET(req: NextRequest) {
  const user = await getCurrentUser(req);
  if (!user) return unauthorized();

  const sb = getSupabase();
  const { data, error } = await sb
    .from("classes")
    .select("*")
    .eq("ecole_id", user.ecole_id)
    .order("nom");

  if (error) return NextResponse.json({ detail: error.message }, { status: 500 });
  return NextResponse.json(data);
}

export async function POST(req: NextRequest) {
  const user = await getCurrentUser(req);
  if (!user) return unauthorized();

  const body = await req.json();
  const { nom, niveau, annee_scolaire, montant_scolarite } = body;

  if (!nom || !niveau) {
    return NextResponse.json({ detail: "Nom et niveau requis" }, { status: 400 });
  }

  const sb = getSupabase();
  const { data, error } = await sb
    .from("classes")
    .insert({
      ecole_id: user.ecole_id,
      nom,
      niveau,
      annee_scolaire: annee_scolaire ?? "2024-2025",
      montant_scolarite: montant_scolarite ?? 0,
    })
    .select()
    .single();

  if (error) {
    if (error.code === "23505") {
      return NextResponse.json({ detail: "Cette classe existe déjà pour cette année scolaire" }, { status: 400 });
    }
    return NextResponse.json({ detail: error.message }, { status: 500 });
  }
  return NextResponse.json(data, { status: 201 });
}
