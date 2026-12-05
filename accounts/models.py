from django.contrib.auth.models import AbstractUser
from django.db import models

class User(AbstractUser):
    class Roles(models.TextChoices):
        ADMIN = "admin", "Admin"
        SELLER = "seller", "Seller"
        BUYER = "buyer", "Buyer"

    role = models.CharField(max_length=20, choices=Roles.choices, default=Roles.BUYER)
