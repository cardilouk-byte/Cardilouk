from django.db import models

class CommissionRule(models.Model):
    class ProductType(models.TextChoices):
        DIGITAL = "digital", "Digital"
        PHYSICAL = "physical", "Physical"
        SERVICE = "service", "Service"
        COURSE = "course", "Course"

    product_type = models.CharField(max_length=20, choices=ProductType.choices, unique=True)
    rate = models.DecimalField(max_digits=5, decimal_places=4, default=0.08)
    active = models.BooleanField(default=True)

    def __str__(self):
        return f"{self.product_type}: {self.rate * 100}%"

    @classmethod
    def rate_for(cls, product_type: str):
        rule = cls.objects.filter(product_type=product_type, active=True).first()
        return float(rule.rate) if rule else 0.08
