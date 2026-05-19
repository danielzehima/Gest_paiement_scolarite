from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel

from app.core.deps import get_current_user
from app.core.supabase_client import get_supabase

router = APIRouter(prefix="/classes", tags=["Classes"])


class ClasseCreate(BaseModel):
    nom: str
    niveau: str
    annee_scolaire: str = "2024-2025"
    montant_scolarite: int = 0


class ClasseUpdate(BaseModel):
    nom: Optional[str] = None
    niveau: Optional[str] = None
    annee_scolaire: Optional[str] = None
    montant_scolarite: Optional[int] = None


@router.get("/")
def lister_classes(current_user: dict = Depends(get_current_user)):
    sb = get_supabase()
    result = (
        sb.table("classes")
        .select("*")
        .eq("ecole_id", current_user["ecole_id"])
        .order("nom")
        .execute()
    )
    return result.data


@router.post("/", status_code=status.HTTP_201_CREATED)
def creer_classe(payload: ClasseCreate, current_user: dict = Depends(get_current_user)):
    sb = get_supabase()
    result = sb.table("classes").insert({
        "ecole_id": current_user["ecole_id"],
        **payload.model_dump(),
    }).execute()
    return result.data[0]


@router.get("/{classe_id}")
def obtenir_classe(classe_id: str, current_user: dict = Depends(get_current_user)):
    sb = get_supabase()
    result = (
        sb.table("classes")
        .select("*, eleves(id, nom, prenoms, statut)")
        .eq("id", classe_id)
        .eq("ecole_id", current_user["ecole_id"])
        .maybe_single()
        .execute()
    )
    if not result.data:
        raise HTTPException(status_code=404, detail="Classe introuvable")
    return result.data


@router.patch("/{classe_id}")
def modifier_classe(
    classe_id: str,
    payload: ClasseUpdate,
    current_user: dict = Depends(get_current_user),
):
    data = payload.model_dump(exclude_none=True)
    if not data:
        raise HTTPException(status_code=400, detail="Aucune donnée à modifier")
    sb = get_supabase()
    result = (
        sb.table("classes")
        .update(data)
        .eq("id", classe_id)
        .eq("ecole_id", current_user["ecole_id"])
        .execute()
    )
    if not result.data:
        raise HTTPException(status_code=404, detail="Classe introuvable")
    return result.data[0]


@router.delete("/{classe_id}", status_code=status.HTTP_204_NO_CONTENT)
def supprimer_classe(classe_id: str, current_user: dict = Depends(get_current_user)):
    sb = get_supabase()
    sb.table("classes").delete().eq("id", classe_id).eq("ecole_id", current_user["ecole_id"]).execute()
