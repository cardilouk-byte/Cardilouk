from rest_framework import serializers
from .models import Wallet, Transaction, PayoutRequest


class WalletSerializer(serializers.ModelSerializer):
    class Meta:
        model = Wallet
        fields = ["id", "balance"]


class TransactionSerializer(serializers.ModelSerializer):
    class Meta:
        model = Transaction
        fields = "__all__"


class PayoutSerializer(serializers.ModelSerializer):
    username = serializers.CharField(source="user.username", read_only=True)

    class Meta:
        model = PayoutRequest
        fields = "__all__"
        read_only_fields = ["user", "status", "processed_at"]
