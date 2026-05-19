from pydantic import BaseModel, field_validator
import re


class LoginRequest(BaseModel):
    telephone: str
    mot_de_passe: str

    @field_validator("telephone")
    @classmethod
    def validate_phone(cls, v: str) -> str:
        v = v.strip().replace(" ", "")
        if not re.match(r"^\+?[0-9]{8,15}$", v):
            raise ValueError("Numéro de téléphone invalide")
        return v


class RegisterRequest(BaseModel):
    nom_ecole:    str
    ville:        str = "Abidjan"
    nom:          str
    prenoms:      str
    telephone:    str
    email:        str | None = None
    mot_de_passe: str

    @field_validator("telephone")
    @classmethod
    def validate_phone(cls, v: str) -> str:
        v = v.strip().replace(" ", "")
        if not re.match(r"^\+?[0-9]{8,15}$", v):
            raise ValueError("Numéro de téléphone invalide")
        return v

    @field_validator("mot_de_passe")
    @classmethod
    def validate_password(cls, v: str) -> str:
        if len(v) < 8:
            raise ValueError("Le mot de passe doit contenir au moins 8 caractères")
        return v


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    role: str
    nom_complet: str
