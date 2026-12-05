from django.contrib import admin
from .models import Wallet, Transaction, PayoutRequest

admin.site.register(Wallet)
admin.site.register(Transaction)
admin.site.register(PayoutRequest)
