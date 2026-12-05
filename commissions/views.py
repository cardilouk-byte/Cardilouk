from rest_framework import viewsets, permissions
from .models import CommissionRule
from .serializers import CommissionRuleSerializer

class CommissionRuleViewSet(viewsets.ModelViewSet):
    queryset = CommissionRule.objects.all().order_by("product_type")
    serializer_class = CommissionRuleSerializer
    permission_classes = [permissions.AllowAny]
