from typing import Optional

from fastapi import APIRouter, Depends, Query

from app.core.deps import get_current_user
from app.core.supabase_client import get_supabase

router = APIRouter(prefix="/arrieres", tags=["Arriérés"])


@router.get("/")
def lister_arrieres(
    statut: Optional[str] = Query(None),
    classe_id: Optional[str] = Query(None),
    current_user: dict = Depends(get_current_user),
):
    sb = get_supabase()
    query = (
        sb.table("arrieres")
        .select(
            "*, "
            "eleves(nom, prenoms, matricule, classes(nom, niveau)), "
            "tranches_paiement(nom, date_echeance, montant)"
        )
        .eq("ecole_id", current_user["ecole_id"])
    )
    if statut:
        query = query.eq("statut", statut)
    result = query.order("created_at", desc=True).execute()

    rows = result.data
    if classe_id:
        rows = [r for r in rows if r.get("eleves", {}).get("classes", {}) and
                str(r["eleves"]["classes"].get("id", "")) == classe_id]
    return rows


@router.get("/stats")
def stats_arrieres(current_user: dict = Depends(get_current_user)):
    sb = get_supabase()
    result = (
        sb.table("arrieres")
        .select("statut, solde")
        .eq("ecole_id", current_user["ecole_id"])
        .execute()
    )
    rows = result.data
    total_impaye = sum(r["solde"] or 0 for r in rows if r["statut"] in ("impaye", "partiel"))
    nb_impaye = sum(1 for r in rows if r["statut"] == "impaye")
    nb_partiel = sum(1 for r in rows if r["statut"] == "partiel")
    return {
        "total_impaye": total_impaye,
        "nb_impaye": nb_impaye,
        "nb_partiel": nb_partiel,
        "nb_solde": sum(1 for r in rows if r["statut"] == "solde"),
    }
