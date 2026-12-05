from rest_framework.routers import DefaultRouter
from .views import CommissionRuleViewSet

router = DefaultRouter()
router.register("rules", CommissionRuleViewSet, basename="rules")
urlpatterns = router.urls
