from django import forms
from django.utils.text import slugify

from orders.models import Order
from shop.models import Boutique, Category, Founder, Product


class StyledForm(forms.ModelForm):
    """Ajoute les classes CSS du tableau de bord à chaque champ."""

    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        for field in self.fields.values():
            w = field.widget
            if isinstance(w, forms.CheckboxInput):
                w.attrs['class'] = 'check'
            elif isinstance(w, forms.ClearableFileInput):
                w.attrs['class'] = 'file'
            else:
                w.attrs['class'] = 'input'
            if isinstance(w, forms.Textarea):
                w.attrs.setdefault('rows', 4)


class SlugMixin:
    """Le lien (slug) est généré à partir du nom s'il est laissé vide."""

    def clean_slug(self):
        slug = self.cleaned_data.get('slug') or slugify(self.cleaned_data.get('name', ''))
        qs = self._meta.model.objects.filter(slug=slug).exclude(pk=self.instance.pk)
        if qs.exists():
            raise forms.ValidationError('Ce lien est déjà utilisé par un autre élément.')
        return slug


class ProductForm(SlugMixin, StyledForm):
    class Meta:
        model = Product
        fields = ['name', 'category', 'reference', 'price', 'compare_at_price', 'carat', 'metal', 'stones', 'weight',
                  'origin', 'description', 'image', 'art', 'stock', 'available', 'is_featured', 'is_new', 'slug']
        labels = {'art': 'Modèle 3D (si pas de photo)', 'slug': 'Lien (laisser vide = automatique)'}

    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        self.fields['slug'].required = False


class CategoryForm(SlugMixin, StyledForm):
    class Meta:
        model = Category
        fields = ['name', 'tagline', 'art', 'image', 'order', 'slug']
        labels = {'art': 'Modèle 3D (si pas de photo)', 'slug': 'Lien (laisser vide = automatique)'}

    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        self.fields['slug'].required = False


class BoutiqueForm(StyledForm):
    class Meta:
        model = Boutique
        fields = ['name', 'district', 'address', 'hours', 'phone', 'map_url', 'order']


class FounderForm(StyledForm):
    class Meta:
        model = Founder
        fields = ['name', 'role', 'portrait', 'intro', 'story', 'quote', 'photo_2', 'photo_3', 'instagram']
        widgets = {'story': forms.Textarea(attrs={'rows': 12})}


class OrderStatusForm(StyledForm):
    class Meta:
        model = Order
        fields = ['status', 'paid']
