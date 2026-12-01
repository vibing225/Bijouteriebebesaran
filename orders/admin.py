from django.contrib import admin

from .models import Order, OrderItem


class OrderItemInline(admin.TabularInline):
    model = OrderItem
    raw_id_fields = ['product']
    extra = 0


@admin.register(Order)
class OrderAdmin(admin.ModelAdmin):
    list_display = ['number', 'first_name', 'last_name', 'phone', 'delivery', 'payment_method', 'status', 'paid', 'created']
    list_filter = ['status', 'paid', 'delivery', 'payment_method', 'created']
    list_editable = ['status', 'paid']
    search_fields = ['number', 'first_name', 'last_name', 'phone']
    inlines = [OrderItemInline]
