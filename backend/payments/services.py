import os
from decimal import Decimal
from django.utils import timezone
from django.conf import settings
import requests
from wallets.services import credit_wallet
from notifications.services import notify
from .models import Payment


def create_moncash_checkout(payment: Payment) -> str:
    """Create a MonCash checkout session. Returns the redirect URL ('' in dev without credentials)."""
    client_id = settings.MONCASH_CLIENT_ID
    client_secret = settings.MONCASH_CLIENT_SECRET
    if not client_id or not client_secret:
        return ""  # dev: use the simulate endpoint
    base = "https://moncashbutton.digicelgroup.com/api" if settings.MONCASH_ENV == "live" else "https://sandbox.moncashbutton.digicelgroup.com/api"
    token_res = requests.post(
        f"{base}/oauth/token",
        data={"grant_type": "client_credentials"},
        auth=(client_id, client_secret),
        timeout=15,
    )
    token_res.raise_for_status()
    token = token_res.json()["access_token"]
    res = requests.post(
        f"{base}/v1/CreatePayment",
        headers={"Authorization": f"Bearer {token}", "Content-Type": "application/json"},
        json={"amount": int(Decimal(str(payment.order.amount))), "orderId": str(payment.pk)},
        timeout=15,
    )
    res.raise_for_status()
    data = res.json()
    payment.provider_ref = data.get("payment_token", {}).get("token", "")
    payment.checkout_url = f"{base.replace('/api', '')}/Payment/Redirect?token={payment.provider_ref}"
    payment.save(update_fields=["provider_ref", "checkout_url"])
    return payment.checkout_url


def mark_paid(payment: Payment, provider_ref: str = ""):
    """Idempotent fulfillment: mark payment + order paid, credit seller wallet, notify."""
    if payment.status == Payment.Status.PAID:
        return payment
    payment.status = Payment.Status.PAID
    payment.paid_at = timezone.now()
    if provider_ref:
        payment.provider_ref = provider_ref
    payment.save()
    order = payment.order
    order.status = "paid"
    order.save()
    seller = order.product.seller
    if seller:
        credit_wallet(seller, "sale", order.seller_earnings, note=f"Vente #{order.pk} - {order.product.title}")
        notify(seller, "Nouvelle vente payée", f"{order.product.title} a été vendu pour {order.amount} $. Vous gagnez {order.seller_earnings} $.")
    buyer = order.buyer
    if buyer:
        notify(buyer, "Paiement confirmé", f"Votre commande #{order.pk} ({order.product.title}) est payée.")
    return payment


def create_stripe_session(payment: Payment) -> str:
    """Create a Stripe Checkout Session via the REST API. Returns the redirect URL ('' in dev without key)."""
    key = settings.STRIPE_SECRET_KEY
    if not key:
        return ""
    res = requests.post(
        "https://api.stripe.com/v1/checkout/sessions",
        auth=(key, ""),
        data={
            "mode": "payment",
            "success_url": f"{settings.SITE_URL}/?payment=success&payment_id={payment.pk}",
            "cancel_url": f"{settings.SITE_URL}/?payment=cancel",
            "client_reference_id": str(payment.pk),
            "line_items[0][price_data][currency]": "usd",
            "line_items[0][price_data][unit_amount]": str(int(Decimal(str(payment.order.amount)) * 100)),
            "line_items[0][price_data][product_data][name]": payment.order.product.title[:120],
            "line_items[0][quantity]": "1",
        },
        timeout=15,
    )
    res.raise_for_status()
    data = res.json()
    payment.provider_ref = data["id"]
    payment.checkout_url = data["url"]
    payment.save(update_fields=["provider_ref", "checkout_url"])
    return payment.checkout_url
