from django.db import transaction as db_transaction
from .models import Wallet, Transaction


@db_transaction.atomic
def credit_wallet(user, kind: str, amount, note: str = ""):
    wallet, _ = Wallet.objects.get_or_create(user=user)
    wallet.balance = wallet.balance + amount
    wallet.save()
    return Transaction.objects.create(wallet=wallet, kind=kind, amount=amount, note=note)


@db_transaction.atomic
def debit_wallet(user, kind: str, amount, note: str = ""):
    wallet, _ = Wallet.objects.get_or_create(user=user)
    if wallet.balance < amount:
        raise ValueError("Solde insuffisant")
    wallet.balance = wallet.balance - amount
    wallet.save()
    return Transaction.objects.create(wallet=wallet, kind=kind, amount=-amount, note=note)
