from django.contrib import admin
from .models import CommissionRule

@admin.register(CommissionRule)
class CommissionRuleAdmin(admin.ModelAdmin):
    list_display = ["product_type", "rate", "active"]
