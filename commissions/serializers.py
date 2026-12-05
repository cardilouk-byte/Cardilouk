from rest_framework import serializers
from .models import CommissionRule

class CommissionRuleSerializer(serializers.ModelSerializer):
    class Meta:
        model = CommissionRule
        fields = ["id", "product_type", "rate", "active"]
