from django.db import models

class Theme(models.Model):
    name = models.CharField(max_length=100)
    primary_color = models.CharField(max_length=20, default="#7c3aed")
    secondary_color = models.CharField(max_length=20, default="#06b6d4")
    background_color = models.CharField(max_length=20, default="#ffffff")
    text_color = models.CharField(max_length=20, default="#111827")
    font_family = models.CharField(max_length=100, default="Inter")
    is_active = models.BooleanField(default=False)

    def save(self, *args, **kwargs):
        if self.is_active:
            Theme.objects.exclude(pk=self.pk).update(is_active=False)
        super().save(*args, **kwargs)

    def __str__(self):
        return self.name

class Page(models.Model):
    title = models.CharField(max_length=200)
    slug = models.SlugField(unique=True)
    is_published = models.BooleanField(default=False)
    is_home = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    def save(self, *args, **kwargs):
        if self.is_home:
            Page.objects.exclude(pk=self.pk).update(is_home=False)
        super().save(*args, **kwargs)

    def __str__(self):
        return self.title

class PageSection(models.Model):
    page = models.ForeignKey(Page, on_delete=models.CASCADE, related_name="sections")
    type = models.CharField(max_length=50)
    order = models.PositiveIntegerField(default=0)
    config = models.JSONField(default=dict, blank=True)
    visible = models.BooleanField(default=True)

    class Meta:
        ordering = ["order"]
