from django.db.models import Case, IntegerField, Q, When
from django.shortcuts import get_object_or_404, render

from cart.forms import AddToCartForm

from .models import Boutique, Category, Founder, Product

SORTS = {
    'nouveautes': ('-created', 'Nouveautés'),
    'prix-asc': ('price', 'Prix croissant'),
    'prix-desc': ('-price', 'Prix décroissant'),
}


def home(request):
    """Accueil court : héros 3D, univers, sélection, fondatrice, visite."""
    products = Product.objects.filter(available=True).select_related('category')
    return render(request, 'shop/home.html', {
        # Les pièces avec une vraie photo passent en premier
        'featured': products.filter(is_featured=True).annotate(
            has_photo=Case(When(image='', then=0), default=1, output_field=IntegerField())
        ).order_by('-has_photo', '-price')[:4],
        'categories': Category.objects.all()[:6],
        'founder': Founder.get(),
    })


def catalogue(request, slug=None):
    category = get_object_or_404(Category, slug=slug) if slug else None
    products = Product.objects.filter(available=True).select_related('category')
    if category:
        products = products.filter(category=category)

    q = request.GET.get('q', '').strip()
    if q:
        products = products.filter(Q(name__icontains=q) | Q(description__icontains=q) | Q(stones__icontains=q))

    carat = request.GET.get('carat')
    if carat and carat.isdigit():
        products = products.filter(carat=int(carat))

    metal = request.GET.get('metal')
    if metal in dict(Product.METAL_CHOICES):
        products = products.filter(metal=metal)

    sort = request.GET.get('tri', 'nouveautes')
    products = products.order_by(SORTS.get(sort, SORTS['nouveautes'])[0])

    return render(request, 'shop/catalogue.html', {
        'category': category,
        'products': products,
        'q': q,
        'carat': carat,
        'metal': metal,
        'sort': sort,
        'sorts': [(k, v[1]) for k, v in SORTS.items()],
        'carats': Product.CARAT_CHOICES,
        'metals': Product.METAL_CHOICES,
    })


def product_detail(request, slug):
    product = get_object_or_404(Product.objects.select_related('category'), slug=slug, available=True)
    related = Product.objects.filter(category=product.category, available=True).exclude(pk=product.pk)[:4]
    return render(request, 'shop/product.html', {
        'product': product,
        'related': related,
        'form': AddToCartForm(),
    })


def maison(request):
    """La marque : histoire, savoir-faire, engagements."""
    return render(request, 'shop/maison.html', {'founder': Founder.get()})


def founder(request):
    """La fondatrice : portrait, histoire, citation, sa sélection."""
    return render(request, 'shop/founder.html', {
        'founder': Founder.get(),
        'selection': Product.objects.filter(available=True, is_featured=True).select_related('category')[:4],
    })


def guide(request):
    """Conseils d'achat : carats, couleurs d'or, tailles, entretien, questions."""
    return render(request, 'shop/guide.html')


def boutiques(request):
    """Venir nous voir et nous contacter."""
    return render(request, 'shop/boutiques.html', {'boutiques': Boutique.objects.all()})
