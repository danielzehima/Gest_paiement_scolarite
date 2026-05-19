from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status
from pydantic import BaseModel

from app.core.deps import get_current_user
from app.core.supabase_client import get_supabase

router = APIRouter(prefix="/eleves", tags=["Élèves"])


class EleveCreate(BaseModel):
    classe_id: str
    nom: str
    prenoms: str
    matricule: Optional[str] = None
    date_naissance: Optional[str] = None
    sexe: Optional[str] = None


class EleveUpdate(BaseModel):
    classe_id: Optional[str] = None
    nom: Optional[str] = None
    prenoms: Optional[str] = None
    statut: Optional[str] = None
    matricule: Optional[str] = None


@router.get("/")
def lister_eleves(
    classe_id: Optional[str] = Query(None),
    statut: Optional[str] = Query(None),
    current_user: dict = Depends(get_current_user),
):
    sb = get_supabase()
    query = (
        sb.table("eleves")
        .select("*, classes(nom, niveau)")
        .eq("ecole_id", current_user["ecole_id"])
    )
    if classe_id:
        query = query.eq("classe_id", classe_id)
    if statut:
        query = query.eq("statut", statut)
    result = query.order("nom").execute()
    return result.data


@router.post("/", status_code=status.HTTP_201_CREATED)
def creer_eleve(payload: EleveCreate, current_user: dict = Depends(get_current_user)):
    sb = get_supabase()
    result = sb.table("eleves").insert({
        "ecole_id": current_user["ecole_id"],
        **payload.model_dump(exclude_none=True),
    }).execute()
    return result.data[0]


@router.get("/{eleve_id}")
def obtenir_eleve(eleve_id: str, current_user: dict = Depends(get_current_user)):
    sb = get_supabase()
    result = (
        sb.table("eleves")
        .select("*, classes(nom, niveau), tranches_paiement(*)")
        .eq("id", eleve_id)
        .eq("ecole_id", current_user["ecole_id"])
        .maybe_single()
        .execute()
    )
    if not result.data:
        raise HTTPException(status_code=404, detail="Élève introuvable")
    return result.data


@router.patch("/{eleve_id}")
def modifier_eleve(
    eleve_id: str,
    payload: EleveUpdate,
    current_user: dict = Depends(get_current_user),
):
    data = payload.model_dump(exclude_none=True)
    if not data:
        raise HTTPException(status_code=400, detail="Aucune donnée à modifier")
    sb = get_supabase()
    result = (
        sb.table("eleves")
        .update(data)
        .eq("id", eleve_id)
        .eq("ecole_id", current_user["ecole_id"])
        .execute()
    )
    if not result.data:
        raise HTTPException(status_code=404, detail="Élève introuvable")
    return result.data[0]


@router.delete("/{eleve_id}", status_code=status.HTTP_204_NO_CONTENT)
def supprimer_eleve(eleve_id: str, current_user: dict = Depends(get_current_user)):
    sb = get_supabase()
    sb.table("eleves").delete().eq("id", eleve_id).eq("ecole_id", current_user["ecole_id"]).execute()
