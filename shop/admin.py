from django.contrib import admin

from .models import Boutique, Category, Founder, Product


@admin.register(Category)
class CategoryAdmin(admin.ModelAdmin):
    list_display = ['name', 'order']
    list_editable = ['order']
    prepopulated_fields = {'slug': ('name',)}


@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):
    list_display = ['name', 'reference', 'category', 'carat', 'price', 'stock', 'available', 'is_featured', 'is_new']
    list_filter = ['category', 'carat', 'metal', 'available', 'is_featured', 'is_new']
    list_editable = ['price', 'stock', 'available', 'is_featured', 'is_new']
    search_fields = ['name', 'reference', 'description']
    prepopulated_fields = {'slug': ('name',)}


@admin.register(Boutique)
class BoutiqueAdmin(admin.ModelAdmin):
    list_display = ['name', 'district', 'hours', 'phone']


@admin.register(Founder)
class FounderAdmin(admin.ModelAdmin):
    fieldsets = [
        (None, {'fields': ['name', 'role', 'portrait']}),
        ('Textes', {'fields': ['intro', 'story', 'quote']}),
        ('Galerie & réseaux', {'fields': ['photo_2', 'photo_3', 'instagram']}),
    ]

    def has_add_permission(self, request):
        return not Founder.objects.exists()
