import uuid as uuid_mod
from datetime import datetime
from typing import Optional

from fastapi import APIRouter, Depends, Query, HTTPException, status
from pydantic import BaseModel

from app.core.config import settings
from app.core.deps import get_current_user
from app.core.supabase_client import get_supabase
from app.services.payment_service import cinetpay

router = APIRouter(prefix="/paiements", tags=["Paiements"])


class InitierPaiementRequest(BaseModel):
    eleve_id: str
    tranche_id: Optional[str] = None
    montant: int
    mode_paiement: str
    telephone_payeur: Optional[str] = None
    note: Optional[str] = None


def _generate_reference() -> str:
    return f"SCOL-{datetime.now().strftime('%Y%m%d')}-{uuid_mod.uuid4().hex[:8].upper()}"


@router.post("/initier")
def initier_paiement(
    payload: InitierPaiementRequest,
    current_user: dict = Depends(get_current_user),
):
    sb = get_supabase()
    reference = _generate_reference()

    transaction_data = {
        "ecole_id": current_user["ecole_id"],
        "eleve_id": payload.eleve_id,
        "montant": payload.montant,
        "mode_paiement": payload.mode_paiement,
        "statut": "en_attente",
        "reference_interne": reference,
    }
    if payload.tranche_id:
        transaction_data["tranche_id"] = payload.tranche_id
    if payload.telephone_payeur:
        transaction_data["telephone_payeur"] = payload.telephone_payeur
    if payload.note:
        transaction_data["note"] = payload.note

    result = sb.table("transactions").insert(transaction_data).execute()
    transaction = result.data[0]

    redirect_url = None
    if payload.mode_paiement in {"mtn_money", "orange_money", "moov_money"}:
        try:
            import asyncio
            cinetpay_resp = asyncio.get_event_loop().run_until_complete(
                cinetpay.initier_paiement(
                    reference=reference,
                    montant=payload.montant,
                    telephone=payload.telephone_payeur or "",
                    description=f"Scolarité élève {payload.eleve_id}",
                    return_url=f"{settings.FRONTEND_URL}/paiement/confirmation/{reference}",
                )
            )
            redirect_url = cinetpay_resp.get("data", {}).get("payment_url")
        except Exception:
            pass

    return {
        "transaction_id": transaction["id"],
        "reference_interne": reference,
        "statut": transaction["statut"],
        "redirect_url": redirect_url,
    }


@router.get("/")
def lister_transactions(
    eleve_id: Optional[str] = Query(None),
    statut: Optional[str] = Query(None),
    current_user: dict = Depends(get_current_user),
):
    sb = get_supabase()
    query = (
        sb.table("transactions")
        .select("*, eleves(nom, prenoms, matricule, classes(nom))")
        .eq("ecole_id", current_user["ecole_id"])
        .order("created_at", desc=True)
    )
    if eleve_id:
        query = query.eq("eleve_id", eleve_id)
    if statut:
        query = query.eq("statut", statut)
    result = query.execute()
    return result.data


@router.patch("/{transaction_id}/statut")
def mettre_a_jour_statut(
    transaction_id: str,
    statut: str,
    current_user: dict = Depends(get_current_user),
):
    if statut not in {"en_attente", "success", "echec", "annule", "rembourse"}:
        raise HTTPException(status_code=400, detail="Statut invalide")
    sb = get_supabase()
    result = (
        sb.table("transactions")
        .update({"statut": statut})
        .eq("id", transaction_id)
        .eq("ecole_id", current_user["ecole_id"])
        .execute()
    )
    if not result.data:
        raise HTTPException(status_code=404, detail="Transaction introuvable")
    return result.data[0]
