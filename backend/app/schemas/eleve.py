import uuid
from datetime import date

from pydantic import BaseModel


class EleveCreate(BaseModel):
    classe_id: uuid.UUID
    parent_id: uuid.UUID | None = None
    nom: str
    prenoms: str
    date_naissance: date | None = None
    sexe: str | None = None


class EleveUpdate(BaseModel):
    classe_id: uuid.UUID | None = None
    nom: str | None = None
    prenoms: str | None = None
    statut: str | None = None


class EleveRead(BaseModel):
    id: uuid.UUID
    matricule: str | None
    nom: str
    prenoms: str
    sexe: str | None
    statut: str
    classe_id: uuid.UUID

    model_config = {"from_attributes": True}


class EleveDetail(EleveRead):
    date_naissance: date | None
    photo_url: str | None
    parent_id: uuid.UUID | None

    model_config = {"from_attributes": True}
