from django.urls import path

from . import views

app_name = 'dashboard'

urlpatterns = [
    path('connexion/', views.Login.as_view(), name='login'),
    path('deconnexion/', views.Logout.as_view(), name='logout'),
    path('', views.Overview.as_view(), name='overview'),

    path('commandes/', views.OrderList.as_view(), name='orders'),
    path('commandes/<int:pk>/', views.OrderDetail.as_view(), name='order'),

    path('bijoux/', views.ProductList.as_view(), name='products'),
    path('bijoux/nouveau/', views.ProductCreate.as_view(), name='product_add'),
    path('bijoux/<int:pk>/', views.ProductUpdate.as_view(), name='product_edit'),
    path('bijoux/<int:pk>/supprimer/', views.ProductDelete.as_view(), name='product_delete'),

    path('categories/', views.CategoryList.as_view(), name='categories'),
    path('categories/nouvelle/', views.CategoryCreate.as_view(), name='category_add'),
    path('categories/<int:pk>/', views.CategoryUpdate.as_view(), name='category_edit'),

    path('boutiques/', views.BoutiqueList.as_view(), name='boutiques'),
    path('boutiques/nouvelle/', views.BoutiqueCreate.as_view(), name='boutique_add'),
    path('boutiques/<int:pk>/', views.BoutiqueUpdate.as_view(), name='boutique_edit'),
    path('boutiques/<int:pk>/supprimer/', views.BoutiqueDelete.as_view(), name='boutique_delete'),

    path('fondatrice/', views.FounderUpdate.as_view(), name='founder'),
]
