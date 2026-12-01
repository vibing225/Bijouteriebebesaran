from django.conf import settings

from shop.models import Product


class Cart:
    """Panier stocké dans la session : {product_id: {'quantity': n}}."""

    def __init__(self, request):
        self.session = request.session
        self.cart = self.session.setdefault(settings.CART_SESSION_ID, {})

    def add(self, product, quantity=1, override=False):
        pid = str(product.id)
        item = self.cart.setdefault(pid, {'quantity': 0})
        item['quantity'] = quantity if override else item['quantity'] + quantity
        item['quantity'] = max(1, min(item['quantity'], product.stock or 1))
        self.save()

    def remove(self, product):
        self.cart.pop(str(product.id), None)
        self.save()

    def clear(self):
        self.session[settings.CART_SESSION_ID] = {}
        self.cart = self.session[settings.CART_SESSION_ID]
        self.save()

    def save(self):
        self.session.modified = True

    def __iter__(self):
        products = Product.objects.filter(id__in=self.cart.keys()).select_related('category')
        for product in products:
            quantity = self.cart[str(product.id)]['quantity']
            yield {
                'product': product,
                'quantity': quantity,
                'price': product.price,
                'total': product.price * quantity,
            }

    def __len__(self):
        return sum(item['quantity'] for item in self.cart.values())

    @property
    def total(self):
        return sum(item['total'] for item in self)
