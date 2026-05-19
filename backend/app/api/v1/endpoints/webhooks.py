import httpx
from fastapi import APIRouter, BackgroundTasks, Depends, Request
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import settings
from app.core.database import get_db
from app.models.transaction import Transaction
from app.services.payment_service import cinetpay

router = APIRouter(prefix="/webhooks", tags=["Webhooks"])


async def notifier_n8n(transaction_id: str, reference: str, montant: int, statut: str):
    """Envoie une notification à n8n pour déclencher le reçu PDF + WhatsApp."""
    try:
        async with httpx.AsyncClient(timeout=10.0) as client:
            await client.post(
                f"{settings.N8N_WEBHOOK_BASE_URL}/paiement-confirme",
                json={
                    "transaction_id": transaction_id,
                    "reference": reference,
                    "montant": montant,
                    "statut": statut,
                },
            )
    except Exception:
        pass  # n8n non bloquant, les erreurs sont loguées côté n8n


@router.post("/cinetpay")
async def webhook_cinetpay(
    request: Request,
    background_tasks: BackgroundTasks,
    db: AsyncSession = Depends(get_db),
):
    """
    Endpoint appelé par CinetPay après confirmation d'un paiement Mobile Money.
    CinetPay envoie un POST application/x-www-form-urlencoded.
    """
    form = await request.form()
    data = dict(form)

    reference = data.get("cpm_trans_id", "")
    statut_operateur = data.get("cpm_result", "")

    result = await db.execute(
        select(Transaction).where(Transaction.reference_interne == reference)
    )
    transaction = result.scalar_one_or_none()
    if not transaction:
        return {"code": "NOT_FOUND"}

    # Mettre à jour selon la réponse CinetPay
    if statut_operateur == "00":
        transaction.statut = "success"
        transaction.reference_operateur = data.get("cpm_payid")
        transaction.montant_recu = int(data.get("cpm_amount", transaction.montant))
    else:
        transaction.statut = "echec"

    transaction.operateur_payload = data

    await db.commit()

    if transaction.statut == "success":
        background_tasks.add_task(
            notifier_n8n,
            str(transaction.id),
            reference,
            int(transaction.montant),
            "success",
        )

    return {"code": "OK"}
