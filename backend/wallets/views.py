from django.utils import timezone
from django.db.models import Sum
from rest_framework import viewsets, permissions, status
from rest_framework.decorators import action
from rest_framework.response import Response
from notifications.services import notify
from .models import Wallet, Transaction, PayoutRequest
from .serializers import WalletSerializer, TransactionSerializer, PayoutSerializer
from .services import debit_wallet


class WalletViewSet(viewsets.GenericViewSet, permissions.IsAuthenticated and viewsets.mixins.ListModelMixin or viewsets.mixins.ListModelMixin):
    serializer_class = WalletSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Wallet.objects.filter(user=self.request.user)

    def list(self, request, *args, **kwargs):
        wallet, _ = Wallet.objects.get_or_create(user=request.user)
        return Response(WalletSerializer(wallet).data)


class TransactionViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = TransactionSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Transaction.objects.filter(wallet__user=self.request.user)


class PayoutViewSet(viewsets.ModelViewSet):
    serializer_class = PayoutSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        qs = PayoutRequest.objects.all()
        if not self.request.user.is_staff:
            qs = qs.filter(user=self.request.user)
        return qs

    def perform_create(self, serializer):
        payout = serializer.save(user=self.request.user)
        notify(self.request.user, "Demande de retrait", f"Votre demande de retrait de {payout.amount} $ est en attente.")

    @action(detail=True, methods=["post"], permission_classes=[permissions.IsAdminUser])
    def approve(self, request, pk=None):
        payout = self.get_object()
        if payout.status != PayoutRequest.Status.PENDING:
            return Response({"detail": "Déjà traitée"}, status=status.HTTP_400_BAD_REQUEST)
        try:
            debit_wallet(payout.user, "payout", payout.amount, note="Retrait approuvé")
        except ValueError as e:
            return Response({"detail": str(e)}, status=status.HTTP_400_BAD_REQUEST)
        payout.status = PayoutRequest.Status.PAID
        payout.processed_at = timezone.now()
        payout.save()
        notify(payout.user, "Retrait payé", f"Votre retrait de {payout.amount} $ a été payé.")
        return Response(PayoutSerializer(payout).data)

    @action(detail=True, methods=["post"], permission_classes=[permissions.IsAdminUser])
    def reject(self, request, pk=None):
        payout = self.get_object()
        payout.status = PayoutRequest.Status.REJECTED
        payout.processed_at = timezone.now()
        payout.save()
        notify(payout.user, "Retrait refusé", f"Votre demande de retrait de {payout.amount} $ a été refusée.")
        return Response(PayoutSerializer(payout).data)
