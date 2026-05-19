from fastapi import APIRouter

from app.api.v1.endpoints import auth, classes, eleves, paiements, arrieres, webhooks

api_router = APIRouter(prefix="/api/v1")

api_router.include_router(auth.router)
api_router.include_router(classes.router)
api_router.include_router(eleves.router)
api_router.include_router(paiements.router)
api_router.include_router(arrieres.router)
api_router.include_router(webhooks.router)
