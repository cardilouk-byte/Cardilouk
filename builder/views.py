from rest_framework.decorators import api_view
from rest_framework.response import Response
from cms.models import Theme, Page
from cms.serializers import ThemeSerializer, PageSerializer

@api_view(["GET"])
def public_config(request):
    theme = Theme.objects.filter(is_active=True).first()
    pages = Page.objects.filter(is_published=True).prefetch_related("sections")
    return Response({
        "theme": ThemeSerializer(theme).data if theme else None,
        "pages": PageSerializer(pages, many=True).data,
    })
