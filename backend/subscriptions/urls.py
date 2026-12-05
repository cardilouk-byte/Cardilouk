from rest_framework.routers import DefaultRouter
from .views import PlanViewSet, SubscriptionViewSet

router = DefaultRouter()
router.register("plans", PlanViewSet, basename="plans")
router.register("subs", SubscriptionViewSet, basename="subs")
urlpatterns = router.urls
