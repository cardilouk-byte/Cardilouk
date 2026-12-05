from rest_framework import viewsets, permissions
from .models import Theme, Page, PageSection
from .serializers import ThemeSerializer, PageSerializer, PageSectionSerializer

class ThemeViewSet(viewsets.ModelViewSet):
    queryset = Theme.objects.all()
    serializer_class = ThemeSerializer
    permission_classes = [permissions.AllowAny]

class PageViewSet(viewsets.ModelViewSet):
    queryset = Page.objects.prefetch_related("sections").order_by("slug")
    serializer_class = PageSerializer
    permission_classes = [permissions.AllowAny]
    lookup_field = "slug"

class PageSectionViewSet(viewsets.ModelViewSet):
    queryset = PageSection.objects.all()
    serializer_class = PageSectionSerializer
    permission_classes = [permissions.AllowAny]
