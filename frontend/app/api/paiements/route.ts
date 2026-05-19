import { NextRequest, NextResponse } from "next/server";
import { getSupabase } from "@/lib/supabase-server";
import { getCurrentUser, unauthorized } from "@/lib/auth-server";

function generateReference(): string {
  const now = new Date();
  const date = now.toISOString().slice(0, 10).replace(/-/g, "");
  const rand = Math.random().toString(36).slice(2, 10).toUpperCase();
  return `SCOL-${date}-${rand}`;
}

export async function GET(req: NextRequest) {
  const user = await getCurrentUser(req);
  if (!user) return unauthorized();

  const { searchParams } = new URL(req.url);
  const eleve_id = searchParams.get("eleve_id");
  const statut = searchParams.get("statut");

  const sb = getSupabase();
  let query = sb
    .from("transactions")
    .select("*, eleves(nom, prenoms, matricule, classes(nom))")
    .eq("ecole_id", user.ecole_id)
    .order("created_at", { ascending: false });

  if (eleve_id) query = query.eq("eleve_id", eleve_id);
  if (statut) query = query.eq("statut", statut);

  const { data, error } = await query;
  if (error) return NextResponse.json({ detail: error.message }, { status: 500 });
  return NextResponse.json(data);
}

export async function POST(req: NextRequest) {
  const user = await getCurrentUser(req);
  if (!user) return unauthorized();

  const body = await req.json();
  const { eleve_id, tranche_id, montant, mode_paiement, telephone_payeur, note } = body;

  if (!eleve_id || !montant || !mode_paiement) {
    return NextResponse.json({ detail: "Élève, montant et mode de paiement requis" }, { status: 400 });
  }

  const reference = generateReference();
  const sb = getSupabase();

  const insert: Record<string, unknown> = {
    ecole_id: user.ecole_id,
    eleve_id,
    montant,
    mode_paiement,
    statut: "en_attente",
    reference_interne: reference,
  };
  if (tranche_id) insert.tranche_id = tranche_id;
  if (telephone_payeur) insert.telephone_payeur = telephone_payeur;
  if (note) insert.note = note;

  const { data, error } = await sb.from("transactions").insert(insert).select().single();
  if (error) return NextResponse.json({ detail: error.message }, { status: 500 });

  return NextResponse.json({
    transaction_id: data.id,
    reference_interne: reference,
    statut: data.statut,
    redirect_url: null,
  }, { status: 201 });
}
