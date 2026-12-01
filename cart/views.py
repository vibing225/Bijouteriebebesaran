from django.contrib import messages
from django.shortcuts import get_object_or_404, redirect, render
from django.views.decorators.http import require_POST

from shop.models import Product

from .cart import Cart
from .forms import AddToCartForm


@require_POST
def cart_add(request, product_id):
    product = get_object_or_404(Product, id=product_id, available=True)
    form = AddToCartForm(request.POST)
    if form.is_valid():
        Cart(request).add(product, form.cleaned_data['quantity'], form.cleaned_data['override'])
        if not form.cleaned_data['override']:
            messages.success(request, f'« {product.name} » a été ajouté à votre panier.')
    return redirect(request.POST.get('next') or 'cart:detail')


@require_POST
def cart_remove(request, product_id):
    product = get_object_or_404(Product, id=product_id)
    Cart(request).remove(product)
    return redirect('cart:detail')


def cart_detail(request):
    return render(request, 'cart/detail.html')
