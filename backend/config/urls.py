from django.contrib import admin
from django.urls import include, path

urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/auth/", include("accounts.urls")),
    path("api/marketplace/", include("marketplace.urls")),
    path("api/commissions/", include("commissions.urls")),
    path("api/cms/", include("cms.urls")),
    path("api/builder/", include("builder.urls")),
    path("api/wallets/", include("wallets.urls")),
    path("api/subscriptions/", include("subscriptions.urls")),
    path("api/notifications/", include("notifications.urls")),
    path("api/payments/", include("payments.urls")),
]
