"""Tableau de bord de la Maison Bébé Saran (réservé à l'équipe)."""
from datetime import timedelta

from django.contrib import messages
from django.contrib.auth import views as auth_views
from django.contrib.auth.mixins import UserPassesTestMixin
from django.db.models import Count, F, Q, Sum
from django.shortcuts import get_object_or_404, redirect
from django.urls import reverse, reverse_lazy
from django.utils import timezone
from django.views import View, generic

from orders.models import Order, OrderItem
from shop.models import Boutique, Category, Founder, Product

from .forms import BoutiqueForm, CategoryForm, FounderForm, OrderStatusForm, ProductForm

OPEN_STATUSES = ['pending_payment', 'confirmed', 'ready']
SOLD_STATUSES = ['confirmed', 'ready', 'delivered']
LOW_STOCK = 1


class Login(auth_views.LoginView):
    template_name = 'dashboard/login.html'
    redirect_authenticated_user = True
    next_page = reverse_lazy('dashboard:overview')


class Logout(auth_views.LogoutView):
    next_page = reverse_lazy('dashboard:login')


class StaffMixin(UserPassesTestMixin):
    """Accès réservé aux comptes « équipe » ; ajoute les compteurs du menu."""
    login_url = reverse_lazy('dashboard:login')
    section = ''

    def test_func(self):
        u = self.request.user
        return u.is_active and u.is_staff

    def get_context_data(self, **kwargs):
        ctx = super().get_context_data(**kwargs)
        ctx['section'] = self.section
        ctx['open_orders'] = Order.objects.filter(status__in=OPEN_STATUSES).count()
        return ctx


def revenue(orders):
    total = OrderItem.objects.filter(order__in=orders).aggregate(s=Sum(F('price') * F('quantity')))['s']
    return total or 0


# ---------------------------------------------------------------- Vue d'ensemble
class Overview(StaffMixin, generic.TemplateView):
    template_name = 'dashboard/overview.html'
    section = 'overview'

    def get_context_data(self, **kwargs):
        ctx = super().get_context_data(**kwargs)
        now = timezone.localtime()
        month_start = now.replace(day=1, hour=0, minute=0, second=0, microsecond=0)
        sold = Order.objects.filter(status__in=SOLD_STATUSES)
        month = sold.filter(created__gte=month_start)

        # Ventes des 14 derniers jours (pour le mini-graphique)
        days = []
        for i in range(13, -1, -1):
            day = (now - timedelta(days=i)).date()
            days.append({'day': day, 'total': revenue(sold.filter(created__date=day))})
        peak = max([d['total'] for d in days] + [1])
        for d in days:
            d['pct'] = round(d['total'] / peak * 100)

        ctx.update({
            'month_revenue': revenue(month),
            'month_orders': month.count(),
            'to_process': Order.objects.filter(status__in=['pending_payment', 'confirmed']).count(),
            'products_live': Product.objects.filter(available=True).count(),
            'low_stock': Product.objects.filter(available=True, stock__lte=LOW_STOCK).select_related('category')[:6],
            'recent': Order.objects.prefetch_related('items')[:6],
            'by_status': Order.objects.values('status').annotate(n=Count('id')),
            'status_labels': dict(Order.STATUS_CHOICES),
            'days': days,
        })
        return ctx


# ---------------------------------------------------------------- Commandes
class OrderList(StaffMixin, generic.ListView):
    template_name = 'dashboard/orders.html'
    section = 'orders'
    paginate_by = 20

    def get_queryset(self):
        qs = Order.objects.prefetch_related('items')
        status = self.request.GET.get('statut')
        if status:
            qs = qs.filter(status=status)
        q = self.request.GET.get('q', '').strip()
        if q:
            qs = qs.filter(Q(number__icontains=q) | Q(first_name__icontains=q) | Q(last_name__icontains=q) | Q(phone__icontains=q))
        return qs

    def get_context_data(self, **kwargs):
        ctx = super().get_context_data(**kwargs)
        ctx.update(statuses=Order.STATUS_CHOICES, current=self.request.GET.get('statut', ''), q=self.request.GET.get('q', ''))
        return ctx


class OrderDetail(StaffMixin, generic.UpdateView):
    model = Order
    form_class = OrderStatusForm
    template_name = 'dashboard/order_detail.html'
    section = 'orders'

    def get_queryset(self):
        return Order.objects.prefetch_related('items__product')

    def form_valid(self, form):
        messages.success(self.request, f'Commande {self.object.number} mise à jour.')
        return super().form_valid(form)

    def get_success_url(self):
        return reverse('dashboard:order', args=[self.object.pk])


# ---------------------------------------------------------------- Formulaires génériques
class FormMixin(StaffMixin):
    template_name = 'dashboard/form.html'
    back_url = None
    title = ''

    def get_context_data(self, **kwargs):
        ctx = super().get_context_data(**kwargs)
        ctx['title'] = self.title or (f'Modifier « {self.object} »' if getattr(self, 'object', None) else 'Ajouter')
        ctx['back_url'] = self.back_url
        ctx['can_delete'] = bool(getattr(self, 'delete_url_name', None) and getattr(self, 'object', None))
        if ctx['can_delete']:
            ctx['delete_url'] = reverse(self.delete_url_name, args=[self.object.pk])
        return ctx

    def form_valid(self, form):
        messages.success(self.request, 'Modifications enregistrées.')
        return super().form_valid(form)


# ---------------------------------------------------------------- Bijoux
class ProductList(StaffMixin, generic.ListView):
    template_name = 'dashboard/products.html'
    section = 'products'
    paginate_by = 24

    def get_queryset(self):
        qs = Product.objects.select_related('category').order_by('-created')
        q = self.request.GET.get('q', '').strip()
        if q:
            qs = qs.filter(Q(name__icontains=q) | Q(reference__icontains=q))
        cat = self.request.GET.get('categorie')
        if cat:
            qs = qs.filter(category__slug=cat)
        if self.request.GET.get('stock') == 'bas':
            qs = qs.filter(stock__lte=LOW_STOCK)
        return qs

    def get_context_data(self, **kwargs):
        ctx = super().get_context_data(**kwargs)
        ctx.update(categories=Category.objects.all(), q=self.request.GET.get('q', ''),
                   current=self.request.GET.get('categorie', ''), low=self.request.GET.get('stock') == 'bas')
        return ctx


class ProductCreate(FormMixin, generic.CreateView):
    model = Product
    form_class = ProductForm
    section = 'products'
    title = 'Nouveau bijou'
    success_url = back_url = reverse_lazy('dashboard:products')


class ProductUpdate(FormMixin, generic.UpdateView):
    model = Product
    form_class = ProductForm
    section = 'products'
    success_url = back_url = reverse_lazy('dashboard:products')
    delete_url_name = 'dashboard:product_delete'


class ProductDelete(StaffMixin, View):
    """Un bijou déjà commandé est retiré de la vente plutôt que supprimé."""

    def post(self, request, pk):
        product = get_object_or_404(Product, pk=pk)
        if product.order_items.exists():
            product.available = False
            product.save(update_fields=['available'])
            messages.info(request, f'« {product} » figure dans des commandes : il a été retiré de la vente.')
        else:
            product.delete()
            messages.success(request, f'« {product} » a été supprimé.')
        return redirect('dashboard:products')


# ---------------------------------------------------------------- Catégories
class CategoryList(StaffMixin, generic.ListView):
    template_name = 'dashboard/categories.html'
    section = 'categories'

    def get_queryset(self):
        return Category.objects.annotate(n=Count('products'))


class CategoryCreate(FormMixin, generic.CreateView):
    model = Category
    form_class = CategoryForm
    section = 'categories'
    title = 'Nouvelle catégorie'
    success_url = back_url = reverse_lazy('dashboard:categories')


class CategoryUpdate(FormMixin, generic.UpdateView):
    model = Category
    form_class = CategoryForm
    section = 'categories'
    success_url = back_url = reverse_lazy('dashboard:categories')


# ---------------------------------------------------------------- Boutiques
class BoutiqueList(StaffMixin, generic.ListView):
    model = Boutique
    template_name = 'dashboard/boutiques.html'
    section = 'boutiques'


class BoutiqueCreate(FormMixin, generic.CreateView):
    model = Boutique
    form_class = BoutiqueForm
    section = 'boutiques'
    title = 'Nouvelle boutique'
    success_url = back_url = reverse_lazy('dashboard:boutiques')


class BoutiqueUpdate(FormMixin, generic.UpdateView):
    model = Boutique
    form_class = BoutiqueForm
    section = 'boutiques'
    success_url = back_url = reverse_lazy('dashboard:boutiques')
    delete_url_name = 'dashboard:boutique_delete'


class BoutiqueDelete(StaffMixin, View):
    def post(self, request, pk):
        b = get_object_or_404(Boutique, pk=pk)
        b.delete()
        messages.success(request, f'« {b} » a été supprimée.')
        return redirect('dashboard:boutiques')


# ---------------------------------------------------------------- Fondatrice
class FounderUpdate(FormMixin, generic.UpdateView):
    form_class = FounderForm
    section = 'founder'
    title = 'Page de la fondatrice'
    success_url = reverse_lazy('dashboard:founder')

    def get_object(self, queryset=None):
        return Founder.objects.first() or Founder.objects.create()

    def get_context_data(self, **kwargs):
        ctx = super().get_context_data(**kwargs)
        ctx['view_url'] = reverse('shop:founder')
        return ctx
