from django.conf import settings
from django.conf.urls.static import static
from django.contrib import admin
from django.urls import include, path

admin.site.site_header = 'Bébé Saran — Administration'
admin.site.site_title = 'Bébé Saran'
admin.site.index_title = 'Gestion de la boutique'

urlpatterns = [
    path('admin/', admin.site.urls),
    path('gestion/', include('dashboard.urls')),
    path('panier/', include('cart.urls')),
    path('commande/', include('orders.urls')),
    path('', include('shop.urls')),
]

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
