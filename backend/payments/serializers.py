from rest_framework import serializers
from .models import Payment


class PaymentSerializer(serializers.ModelSerializer):
    order_id = serializers.IntegerField(source="order.pk", read_only=True)

    class Meta:
        model = Payment
        fields = ["id", "order_id", "provider", "status", "provider_ref", "checkout_url", "created_at", "paid_at"]
