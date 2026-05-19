import { NextRequest, NextResponse } from "next/server";
import { getSupabase } from "@/lib/supabase-server";
import { getCurrentUser, unauthorized } from "@/lib/auth-server";

export async function GET(req: NextRequest) {
  const user = await getCurrentUser(req);
  if (!user) return unauthorized();

  const { searchParams } = new URL(req.url);
  const statut = searchParams.get("statut");

  const sb = getSupabase();
  let query = sb
    .from("arrieres")
    .select(
      "*, eleves(nom, prenoms, matricule, classes(nom, niveau)), tranches_paiement(nom, date_echeance, montant)"
    )
    .eq("ecole_id", user.ecole_id)
    .order("created_at", { ascending: false });

  if (statut) query = query.eq("statut", statut);

  const { data, error } = await query;
  if (error) return NextResponse.json({ detail: error.message }, { status: 500 });
  return NextResponse.json(data);
}
