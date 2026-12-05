from django.urls import path
from .views import create_intent, simulate, moncash_webhook, stripe_webhook

urlpatterns = [
    path("intents/", create_intent),
    path("<int:pk>/simulate/", simulate),
    path("moncash/webhook/", moncash_webhook),
    path("stripe/webhook/", stripe_webhook),
]
