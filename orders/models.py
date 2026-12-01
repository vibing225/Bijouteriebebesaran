import secrets

from django.db import models

from shop.models import Product


class Order(models.Model):
    PAYMENT_CHOICES = [
        ('orange_money', 'Orange Money'),
        ('mtn_momo', 'MTN Mobile Money'),
        ('card', 'Carte bancaire'),
        ('boutique', 'Paiement en boutique'),
    ]
    DELIVERY_CHOICES = [
        ('pickup', 'Retrait en boutique'),
        ('conakry', 'Livraison à Conakry'),
    ]
    STATUS_CHOICES = [
        ('pending_payment', 'En attente de paiement'),
        ('confirmed', 'Confirmée'),
        ('ready', 'Prête'),
        ('delivered', 'Livrée'),
        ('cancelled', 'Annulée'),
    ]

    number = models.CharField('n° de commande', max_length=12, unique=True, editable=False)
    first_name = models.CharField('prénom', max_length=60)
    last_name = models.CharField('nom', max_length=60)
    phone = models.CharField('téléphone', max_length=30)
    email = models.EmailField(blank=True)
    delivery = models.CharField('livraison', max_length=10, choices=DELIVERY_CHOICES, default='pickup')
    address = models.CharField('adresse', max_length=200, blank=True)
    district = models.CharField('quartier / commune', max_length=80, blank=True)
    note = models.TextField('message', blank=True)
    payment_method = models.CharField('paiement', max_length=20, choices=PAYMENT_CHOICES, default='orange_money')
    status = models.CharField('statut', max_length=20, choices=STATUS_CHOICES, default='pending_payment')
    paid = models.BooleanField('payée', default=False)
    created = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created']
        verbose_name = 'commande'

    def __str__(self):
        return f'Commande {self.number}'

    def save(self, *args, **kwargs):
        if not self.number:
            self.number = 'BS-' + secrets.token_hex(3).upper()
        super().save(*args, **kwargs)

    @property
    def total(self):
        return sum(item.total for item in self.items.all())


class OrderItem(models.Model):
    order = models.ForeignKey(Order, related_name='items', on_delete=models.CASCADE)
    product = models.ForeignKey(Product, related_name='order_items', on_delete=models.PROTECT)
    price = models.PositiveBigIntegerField('prix unitaire (GNF)')
    quantity = models.PositiveIntegerField('quantité', default=1)

    def __str__(self):
        return f'{self.quantity} × {self.product}'

    @property
    def total(self):
        return self.price * self.quantity
