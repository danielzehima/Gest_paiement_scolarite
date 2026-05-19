import uuid
import hashlib
import httpx
from tenacity import retry, stop_after_attempt, wait_exponential

from app.core.config import settings


def generate_reference() -> str:
    """Génère une référence de transaction unique de type SCPAY-XXXXXXXX."""
    suffix = uuid.uuid4().hex[:8].upper()
    return f"SCPAY-{suffix}"


class CinetPayService:
    BASE_URL = "https://api-checkout.cinetpay.com/v2"

    def __init__(self):
        self.api_key = settings.CINETPAY_API_KEY
        self.site_id = settings.CINETPAY_SITE_ID

    @retry(stop=stop_after_attempt(3), wait=wait_exponential(multiplier=1, min=2, max=10))
    async def initier_paiement(
        self,
        reference: str,
        montant: int,
        telephone: str,
        description: str,
        return_url: str,
    ) -> dict:
        """
        Initie un paiement Mobile Money via CinetPay.
        Retourne la réponse avec le payment_url.
        """
        payload = {
            "apikey": self.api_key,
            "site_id": self.site_id,
            "transaction_id": reference,
            "amount": montant,
            "currency": "XOF",
            "description": description,
            "return_url": return_url,
            "notify_url": settings.CINETPAY_NOTIFY_URL,
            "customer_phone_number": telephone,
            "channels": "MOBILE_MONEY",
            "lang": "fr",
        }
        async with httpx.AsyncClient(timeout=30.0) as client:
            resp = await client.post(f"{self.BASE_URL}/payment", json=payload)
            resp.raise_for_status()
            return resp.json()

    def verifier_signature(self, payload: dict, signature_recue: str) -> bool:
        """Vérifie la signature HMAC du webhook CinetPay."""
        chaine = (
            payload.get("cpm_site_id", "")
            + payload.get("cpm_trans_id", "")
            + payload.get("cpm_trans_date", "")
            + payload.get("cpm_amount", "")
            + payload.get("cpm_currency", "")
            + payload.get("signature", "")
            + payload.get("payment_method", "")
            + payload.get("cel_phone_num", "")
            + payload.get("cpm_phone_prefixe", "")
            + payload.get("cpm_ipn_ack", "")
            + payload.get("created_at", "")
            + payload.get("updated_at", "")
            + payload.get("payer_id", "")
            + payload.get("payment_method", "")
            + settings.CINETPAY_SECRET_KEY
        )
        expected = hashlib.sha256(chaine.encode()).hexdigest()
        return expected == signature_recue


cinetpay = CinetPayService()
