import uuid

from pydantic import BaseModel, field_validator


MODES_VALIDES = {"mtn_money", "orange_money", "moov_money", "especes", "virement"}


class InitierPaiementRequest(BaseModel):
    eleve_id: uuid.UUID
    tranche_id: uuid.UUID | None = None
    montant: int                        # en FCFA
    mode_paiement: str
    telephone_payeur: str | None = None
    note: str | None = None

    @field_validator("montant")
    @classmethod
    def montant_positif(cls, v: int) -> int:
        if v <= 0:
            raise ValueError("Le montant doit être positif")
        return v

    @field_validator("mode_paiement")
    @classmethod
    def mode_valide(cls, v: str) -> str:
        if v not in MODES_VALIDES:
            raise ValueError(f"Mode de paiement invalide. Valeurs acceptées : {MODES_VALIDES}")
        return v


class PaiementResponse(BaseModel):
    transaction_id: uuid.UUID
    reference_interne: str
    statut: str
    redirect_url: str | None = None     # URL CinetPay si Mobile Money


class TransactionRead(BaseModel):
    id: uuid.UUID
    eleve_id: uuid.UUID
    montant: int
    mode_paiement: str
    statut: str
    reference_interne: str
    reference_operateur: str | None
    telephone_payeur: str | None
    recu_envoye: bool

    model_config = {"from_attributes": True}
