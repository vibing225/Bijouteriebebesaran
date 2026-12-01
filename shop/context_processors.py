from django.conf import settings

from .models import Category


def store(request):
    return {
        'STORE': settings.STORE,
        'PAYMENTS_ENABLED': settings.PAYMENTS_ENABLED,
        'nav_categories': Category.objects.all(),
    }
