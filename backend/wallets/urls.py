from rest_framework.routers import DefaultRouter
from .views import WalletViewSet, TransactionViewSet, PayoutViewSet

router = DefaultRouter()
router.register("wallet", WalletViewSet, basename="wallet")
router.register("transactions", TransactionViewSet, basename="transactions")
router.register("payouts", PayoutViewSet, basename="payouts")
urlpatterns = router.urls
