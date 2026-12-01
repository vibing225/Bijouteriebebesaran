from django.urls import path

from . import views

app_name = 'shop'

urlpatterns = [
    path('', views.home, name='home'),
    path('collections/', views.catalogue, name='catalogue'),
    path('collections/<slug:slug>/', views.catalogue, name='category'),
    path('bijou/<slug:slug>/', views.product_detail, name='product'),
    path('la-maison/', views.maison, name='maison'),
    path('saran/', views.founder, name='founder'),
    path('guide-de-l-or/', views.guide, name='guide'),
    path('boutiques/', views.boutiques, name='boutiques'),
]
