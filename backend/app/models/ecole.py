from sqlalchemy import Boolean, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base
from app.models.base import TimestampMixin, UUIDMixin


class Ecole(Base, UUIDMixin, TimestampMixin):
    __tablename__ = "ecoles"

    nom: Mapped[str] = mapped_column(String(200), nullable=False)
    ville: Mapped[str] = mapped_column(String(100), default="Abidjan", nullable=False)
    telephone: Mapped[str | None] = mapped_column(String(20), nullable=True)
    email: Mapped[str | None] = mapped_column(String(150), unique=True, nullable=True)
    logo_url: Mapped[str | None] = mapped_column(Text, nullable=True)
    actif: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)

    utilisateurs = relationship("Utilisateur", back_populates="ecole")
    classes = relationship("Classe", back_populates="ecole")
    eleves = relationship("Eleve", back_populates="ecole")
    transactions = relationship("Transaction", back_populates="ecole")
