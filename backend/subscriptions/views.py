from rest_framework import viewsets, permissions
from rest_framework.decorators import action
from rest_framework.response import Response
from wallets.services import debit_wallet
from notifications.services import notify
from .models import Plan, SellerSubscription
from .serializers import PlanSerializer, SubscriptionSerializer


class PlanViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Plan.objects.all()
    serializer_class = PlanSerializer
    permission_classes = [permissions.AllowAny]


class SubscriptionViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = SubscriptionSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return SellerSubscription.objects.filter(seller=self.request.user)

    @action(detail=False, methods=["post"])
    def subscribe(self, request):
        plan_id = request.data.get("plan_id")
        try:
            plan = Plan.objects.get(pk=plan_id)
        except Plan.DoesNotExist:
            return Response({"detail": "Plan introuvable"}, status=400)
        try:
            debit_wallet(request.user, "payout", plan.price, note=f"Abonnement {plan.name}")
        except ValueError:
            return Response({"detail": "Solde insuffisant. Rechargez votre portefeuille."}, status=400)
        sub = SellerSubscription.objects.create(seller=request.user, plan=plan)
        notify(request.user, "Abonnement actif", f"Votre abonnement {plan.name} est actif jusqu'au {sub.ends_at:%d/%m/%Y}.")
        return Response(SubscriptionSerializer(sub).data, status=201)
