from django.conf import settings
from django.shortcuts import get_object_or_404, redirect, render

from cart.cart import Cart

from .forms import CheckoutForm
from .models import Order, OrderItem


def checkout(request):
    cart = Cart(request)
    if not len(cart):
        return redirect('cart:detail')

    form = CheckoutForm(request.POST or None)
    if request.method == 'POST' and form.is_valid():
        order = form.save()
        for item in cart:
            OrderItem.objects.create(order=order, product=item['product'], price=item['price'], quantity=item['quantity'])
        cart.clear()
        # --- PAIEMENT EN ATTENTE ---------------------------------------
        # Ici, plus tard : rediriger vers Orange Money / MTN MoMo / carte.
        # if settings.PAYMENTS_ENABLED: return redirect(start_payment(order))
        # ----------------------------------------------------------------
        request.session['last_order'] = order.number
        return redirect('orders:confirmation', number=order.number)

    return render(request, 'orders/checkout.html', {'form': form})


def confirmation(request, number):
    # Seul le client qui vient de commander peut voir sa page de confirmation.
    if request.session.get('last_order') != number:
        return redirect('shop:home')
    order = get_object_or_404(Order, number=number)
    return render(request, 'orders/confirmation.html', {'order': order, 'payments_enabled': settings.PAYMENTS_ENABLED})
