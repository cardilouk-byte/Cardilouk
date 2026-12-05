import json
from django.conf import settings
from django.utils import timezone
from rest_framework import permissions
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from marketplace.models import Order
from .models import Payment
from .serializers import PaymentSerializer
from .services import mark_paid, create_moncash_checkout, create_stripe_session


@api_view(["POST"])
@permission_classes([permissions.AllowAny])
def create_intent(request):
    order_id = request.data.get("order_id")
    provider = request.data.get("provider", "moncash")
    try:
        order = Order.objects.get(pk=order_id)
    except Order.DoesNotExist:
        return Response({"detail": "Commande introuvable"}, status=404)
    if order.status == "paid":
        return Response({"detail": "Commande déjà payée"}, status=400)
    payment = Payment.objects.create(order=order, provider=provider)
    url = ""
    if provider == Payment.Provider.MONCASH:
        url = create_moncash_checkout(payment)
    elif provider == Payment.Provider.STRIPE:
        url = create_stripe_session(payment)
    return Response({
        **PaymentSerializer(payment).data,
        "checkout_url": url,
        "simulate_url": f"/api/payments/{payment.pk}/simulate/" if settings.DEBUG else None,
    }, status=201)


@api_view(["POST"])
@permission_classes([permissions.AllowAny])
def simulate(request, pk):
    """DEV ONLY: simulate a successful provider callback."""
    if not settings.DEBUG:
        return Response({"detail": "Forbidden in production"}, status=403)
    try:
        payment = Payment.objects.get(pk=pk)
    except Payment.DoesNotExist:
        return Response({"detail": "Paiement introuvable"}, status=404)
    mark_paid(payment)
    return Response(PaymentSerializer(payment).data)


@api_view(["POST"])
@permission_classes([permissions.AllowAny])
def moncash_webhook(request):
    payload = json.loads(request.body or b"{}")
    payment_token = payload.get("paymentToken", {}).get("token") or payload.get("token", "")
    try:
        payment = Payment.objects.get(provider_ref=payment_token)
    except Payment.DoesNotExist:
        return Response({"detail": "Paiement inconnu"}, status=404)
    # Production TODO: re-verify the transaction status with the MonCash API using credentials.
    mark_paid(payment, provider_ref=payment_token)
    return Response({"ok": True})


@api_view(["POST"])
@permission_classes([permissions.AllowAny])
def stripe_webhook(request):
    """Handles checkout.session.completed. Production TODO: verify the Stripe signature header."""
    payload = json.loads(request.body or b"{}")
    data = payload.get("data", {}).get("object", {})
    if payload.get("type") == "checkout.session.completed":
        ref = data.get("client_reference_id") or data.get("id", "")
        try:
            payment = Payment.objects.get(provider_ref=ref)
        except Payment.DoesNotExist:
            return Response({"detail": "Paiement inconnu"}, status=404)
        mark_paid(payment, provider_ref=data.get("payment_intent", data.get("id", "")))
    return Response({"ok": True})
