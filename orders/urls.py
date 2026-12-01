from django.urls import path

from . import views

app_name = 'orders'

urlpatterns = [
    path('', views.checkout, name='checkout'),
    path('confirmation/<str:number>/', views.confirmation, name='confirmation'),
]
