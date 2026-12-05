import os
import django

os.environ.setdefault("DJANGO_SETTINGS_MODULE", "config.settings")
django.setup()

from django.contrib.auth import get_user_model
from accounts.models import User
from commissions.models import CommissionRule
from cms.models import Theme, Page, PageSection
from marketplace.models import Category, Product
from subscriptions.models import Plan

User = get_user_model()

if not User.objects.filter(username="admin").exists():
    User.objects.create_superuser("admin", "admin@openmarket.local", "admin123", role="admin")
    print("Admin cree: admin / admin123")

for ptype, rate in [("digital", "0.0800"), ("physical", "0.1000"), ("service", "0.1200"), ("course", "0.1500")]:
    CommissionRule.objects.get_or_create(product_type=ptype, defaults={"rate": rate})

theme, _ = Theme.objects.get_or_create(name="OpenMarket Default", defaults={"is_active": True})
theme.is_active = True
theme.save()

home, _ = Page.objects.get_or_create(slug="/", defaults={"title": "Accueil", "is_published": True, "is_home": True})
if not home.sections.exists():
    PageSection.objects.create(page=home, type="hero", order=0, config={"title": "Bienvenue sur OpenMarket", "subtitle": "La marketplace qui connecte vendeurs et acheteurs"})
    PageSection.objects.create(page=home, type="stats", order=1, config={"sellers": 12, "products": 40, "orders": 120})

cat, _ = Category.objects.get_or_create(name="General", defaults={"slug": "general"})
admin = User.objects.get(username="admin")
for title, price, ptype in [("Ebook Marketing", 15, "digital"), ("T-shirt OpenMarket", 25, "physical"), ("Site web sur mesure", 300, "service"), ("Cours Django", 50, "course")]:
    Product.objects.get_or_create(title=title, defaults={"seller": admin, "category": cat, "price": price, "type": ptype, "description": "Produit de demonstration"})

for name, price in [("Starter", 0), ("Pro", 19.99), ("Business", 49.99)]:
    Plan.objects.get_or_create(name=name, defaults={"price": price, "duration_days": 30, "description": f"Plan {name} pour vendeurs"})

print("Seed termine.")
