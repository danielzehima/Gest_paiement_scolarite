import uuid
from datetime import date

from sqlalchemy import Date, ForeignKey, String, Text
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base
from app.models.base import TimestampMixin, UUIDMixin


class Eleve(Base, UUIDMixin, TimestampMixin):
    __tablename__ = "eleves"

    ecole_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), ForeignKey("ecoles.id", ondelete="CASCADE"), nullable=False
    )
    classe_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), ForeignKey("classes.id"), nullable=False
    )
    parent_id: Mapped[uuid.UUID | None] = mapped_column(
        UUID(as_uuid=True), ForeignKey("utilisateurs.id"), nullable=True
    )
    matricule: Mapped[str | None] = mapped_column(String(50), unique=True, nullable=True)
    nom: Mapped[str] = mapped_column(String(100), nullable=False)
    prenoms: Mapped[str] = mapped_column(String(150), nullable=False)
    date_naissance: Mapped[date | None] = mapped_column(Date, nullable=True)
    sexe: Mapped[str | None] = mapped_column(String(1), nullable=True)
    photo_url: Mapped[str | None] = mapped_column(Text, nullable=True)
    statut: Mapped[str] = mapped_column(String(20), default="actif", nullable=False)

    ecole = relationship("Ecole", back_populates="eleves")
    classe = relationship("Classe", back_populates="eleves")
    parent = relationship("Utilisateur", back_populates="eleves")
    transactions = relationship("Transaction", back_populates="eleve")
    arrieres = relationship("Arriere", back_populates="eleve")
