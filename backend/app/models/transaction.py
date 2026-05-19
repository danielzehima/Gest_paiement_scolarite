import uuid

from sqlalchemy import Boolean, ForeignKey, Numeric, String, Text
from sqlalchemy.dialects.postgresql import JSONB, UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base
from app.models.base import TimestampMixin, UUIDMixin


class Transaction(Base, UUIDMixin, TimestampMixin):
    __tablename__ = "transactions"

    ecole_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), ForeignKey("ecoles.id"), nullable=False
    )
    eleve_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), ForeignKey("eleves.id"), nullable=False
    )
    tranche_id: Mapped[uuid.UUID | None] = mapped_column(
        UUID(as_uuid=True), ForeignKey("tranches_paiement.id"), nullable=True
    )
    parent_id: Mapped[uuid.UUID | None] = mapped_column(
        UUID(as_uuid=True), ForeignKey("utilisateurs.id"), nullable=True
    )

    montant: Mapped[int] = mapped_column(Numeric(12, 0), nullable=False)
    montant_recu: Mapped[int | None] = mapped_column(Numeric(12, 0), nullable=True)

    mode_paiement: Mapped[str] = mapped_column(String(30), nullable=False)
    statut: Mapped[str] = mapped_column(String(20), default="en_attente", nullable=False)

    reference_interne: Mapped[str] = mapped_column(String(100), unique=True, nullable=False)
    reference_operateur: Mapped[str | None] = mapped_column(String(200), nullable=True)
    operateur_payload: Mapped[dict | None] = mapped_column(JSONB, nullable=True)

    telephone_payeur: Mapped[str | None] = mapped_column(String(20), nullable=True)
    note: Mapped[str | None] = mapped_column(Text, nullable=True)
    recu_envoye: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)

    ecole = relationship("Ecole", back_populates="transactions")
    eleve = relationship("Eleve", back_populates="transactions")
    parent = relationship("Utilisateur", back_populates="transactions")
