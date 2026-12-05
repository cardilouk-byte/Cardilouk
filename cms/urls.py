from rest_framework.routers import DefaultRouter
from .views import ThemeViewSet, PageViewSet, PageSectionViewSet

router = DefaultRouter()
router.register("themes", ThemeViewSet)
router.register("pages", PageViewSet)
router.register("sections", PageSectionViewSet)
urlpatterns = router.urls
