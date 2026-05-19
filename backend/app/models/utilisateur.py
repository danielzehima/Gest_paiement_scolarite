import uuid

from sqlalchemy import Boolean, ForeignKey, String
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base
from app.models.base import TimestampMixin, UUIDMixin


class Utilisateur(Base, UUIDMixin, TimestampMixin):
    __tablename__ = "utilisateurs"

    ecole_id: Mapped[uuid.UUID | None] = mapped_column(
        UUID(as_uuid=True), ForeignKey("ecoles.id", ondelete="CASCADE"), nullable=True
    )
    nom: Mapped[str] = mapped_column(String(100), nullable=False)
    prenoms: Mapped[str] = mapped_column(String(150), nullable=False)
    telephone: Mapped[str] = mapped_column(String(20), unique=True, nullable=False)
    email: Mapped[str | None] = mapped_column(String(150), unique=True, nullable=True)
    role: Mapped[str] = mapped_column(String(20), nullable=False)
    mot_de_passe: Mapped[str] = mapped_column(nullable=False)
    est_actif: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)

    ecole = relationship("Ecole", back_populates="utilisateurs")
    eleves = relationship("Eleve", back_populates="parent")
    transactions = relationship("Transaction", back_populates="parent")
