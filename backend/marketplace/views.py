from rest_framework import viewsets, permissions
from notifications.services import notify
from .models import Category, Product, Order
from .serializers import CategorySerializer, ProductSerializer, OrderSerializer


class ProductViewSet(viewsets.ModelViewSet):
    queryset = Product.objects.filter(is_active=True).order_by("-created_at")
    serializer_class = ProductSerializer
    permission_classes = [permissions.AllowAny]
    filterset_fields = ["type", "category"]


class OrderViewSet(viewsets.ModelViewSet):
    queryset = Order.objects.select_related("product").order_by("-created_at")
    serializer_class = OrderSerializer
    permission_classes = [permissions.AllowAny]

    def perform_create(self, serializer):
        order = serializer.save(buyer=self.request.user if self.request.user.is_authenticated else None)
        if order.buyer:
            notify(order.buyer, "Commande créée", f"Votre commande #{order.pk} ({order.product.title}) attend un paiement de {order.amount} $.")


class CategoryViewSet(viewsets.ModelViewSet):
    queryset = Category.objects.all()
    serializer_class = CategorySerializer
    permission_classes = [permissions.AllowAny]
