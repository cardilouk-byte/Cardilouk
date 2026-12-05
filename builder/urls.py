from django.urls import path
from .views import public_config

urlpatterns = [path("public-config/", public_config)]
