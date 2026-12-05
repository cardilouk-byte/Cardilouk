from .models import Notification


def notify(user, title: str, body: str = ""):
    if user is None:
        return None
    return Notification.objects.create(user=user, title=title, body=body)
