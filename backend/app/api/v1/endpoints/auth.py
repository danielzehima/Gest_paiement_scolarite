import uuid
from fastapi import APIRouter, HTTPException, status

from app.core.security import create_access_token, hash_password, verify_password
from app.core.supabase_client import get_supabase
from app.schemas.auth import LoginRequest, RegisterRequest, TokenResponse

router = APIRouter(prefix="/auth", tags=["Authentification"])


@router.post("/login", response_model=TokenResponse)
async def login(payload: LoginRequest):
    sb = get_supabase()

    result = sb.table("utilisateurs").select("*").eq("telephone", payload.telephone).eq("est_actif", True).maybe_single().execute()
    user = result.data

    if not user or not verify_password(payload.mot_de_passe, user["mot_de_passe"]):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Téléphone ou mot de passe incorrect",
        )

    token = create_access_token(
        subject=str(user["id"]),
        extra={"role": user["role"], "ecole_id": str(user["ecole_id"])},
    )
    return TokenResponse(
        access_token=token,
        role=user["role"],
        nom_complet=f"{user['prenoms']} {user['nom']}",
    )


@router.post("/register", response_model=TokenResponse, status_code=status.HTTP_201_CREATED)
async def register(payload: RegisterRequest):
    sb = get_supabase()

    # Vérifier si le téléphone est déjà utilisé
    existing = sb.table("utilisateurs").select("id").eq("telephone", payload.telephone).maybe_single().execute()
    if existing.data:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Ce numéro de téléphone est déjà associé à un compte",
        )

    # Créer l'école
    ecole_result = sb.table("ecoles").insert({
        "nom":       payload.nom_ecole,
        "ville":     payload.ville,
        "telephone": payload.telephone,
        "email":     payload.email,
    }).execute()
    ecole = ecole_result.data[0]

    # Créer le compte administrateur
    user_result = sb.table("utilisateurs").insert({
        "ecole_id":    ecole["id"],
        "nom":         payload.nom.upper(),
        "prenoms":     payload.prenoms,
        "telephone":   payload.telephone,
        "email":       payload.email,
        "role":        "admin",
        "mot_de_passe": hash_password(payload.mot_de_passe),
    }).execute()
    user = user_result.data[0]

    token = create_access_token(
        subject=str(user["id"]),
        extra={"role": user["role"], "ecole_id": str(user["ecole_id"])},
    )
    return TokenResponse(
        access_token=token,
        role=user["role"],
        nom_complet=f"{user['prenoms']} {user['nom']}",
    )
