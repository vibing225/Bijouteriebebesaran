from django.db import models
from django.templatetags.static import static
from django.urls import reverse

ART_CHOICES = [
    ('ring', 'Bague'),
    ('necklace', 'Collier'),
    ('earrings', "Boucles d'oreilles"),
    ('bracelet', 'Bracelet'),
    ('set', 'Parure'),
    ('bands', 'Alliances'),
]


class Category(models.Model):
    name = models.CharField('nom', max_length=80)
    slug = models.SlugField(unique=True)
    tagline = models.CharField('accroche', max_length=160, blank=True)
    art = models.CharField('illustration par défaut', max_length=20, choices=ART_CHOICES, default='ring')
    image = models.ImageField('photo', upload_to='categories/', blank=True)
    order = models.PositiveSmallIntegerField('ordre', default=0)

    class Meta:
        ordering = ['order', 'name']
        verbose_name = 'catégorie'

    def __str__(self):
        return self.name

    def get_absolute_url(self):
        return reverse('shop:category', args=[self.slug])

    @property
    def image_url(self):
        return self.image.url if self.image else static(f'img/jewels/{self.art}.svg')


class Product(models.Model):
    CARAT_CHOICES = [(18, '18 carats'), (21, '21 carats'), (22, '22 carats'), (24, '24 carats')]
    METAL_CHOICES = [
        ('yellow', 'Or jaune'),
        ('white', 'Or blanc'),
        ('rose', 'Or rose'),
    ]

    category = models.ForeignKey(Category, related_name='products', on_delete=models.PROTECT, verbose_name='catégorie')
    name = models.CharField('nom', max_length=140)
    slug = models.SlugField(unique=True)
    reference = models.CharField('référence', max_length=20, unique=True)
    description = models.TextField(blank=True)
    price = models.PositiveBigIntegerField('prix (GNF)')
    compare_at_price = models.PositiveBigIntegerField('ancien prix (GNF)', null=True, blank=True)
    carat = models.PositiveSmallIntegerField(choices=CARAT_CHOICES, default=18)
    metal = models.CharField('métal', max_length=10, choices=METAL_CHOICES, default='yellow')
    stones = models.CharField('pierres', max_length=120, blank=True, help_text='Ex : Diamants 0,50 ct')
    weight = models.DecimalField('poids (g)', max_digits=6, decimal_places=2, null=True, blank=True)
    origin = models.CharField('provenance', max_length=60, blank=True, default='Dubaï')
    art = models.CharField('illustration (si pas de photo)', max_length=20, choices=ART_CHOICES, default='ring')
    image = models.ImageField('photo principale', upload_to='products/', blank=True)
    stock = models.PositiveIntegerField(default=1)
    is_featured = models.BooleanField('pièce d’exception', default=False)
    is_new = models.BooleanField('nouveauté', default=False)
    available = models.BooleanField('en vente', default=True)
    created = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created']
        verbose_name = 'bijou'

    def __str__(self):
        return self.name

    def get_absolute_url(self):
        return reverse('shop:product', args=[self.slug])

    @property
    def image_url(self):
        return self.image.url if self.image else static(f'img/jewels/{self.art}.svg')

    @property
    def tone(self):
        """Fond de carte assorti au métal quand il n'y a pas de photo."""
        return self.metal

    @property
    def in_stock(self):
        return self.available and self.stock > 0


class Boutique(models.Model):
    name = models.CharField('nom', max_length=80)
    district = models.CharField('quartier', max_length=80)
    address = models.CharField('adresse', max_length=200)
    hours = models.CharField('horaires', max_length=120, default='Lun – Sam · 9h30 – 20h00')
    phone = models.CharField('téléphone', max_length=30, blank=True)
    map_url = models.URLField('lien Google Maps', blank=True)
    order = models.PositiveSmallIntegerField(default=0)

    class Meta:
        ordering = ['order']
        verbose_name = 'boutique'

    def __str__(self):
        return self.name


DRAFT = 'Texte provisoire — remplacez-le par les vraies informations depuis l’administration.'


class Founder(models.Model):
    """Page « Saran » : une seule fiche, modifiable dans l'administration."""
    name = models.CharField('prénom / nom', max_length=80, default='Saran Sidibé')
    role = models.CharField('fonction', max_length=120, default='Fondatrice de la Maison Bébé Saran')
    portrait = models.ImageField('portrait', upload_to='founder/', blank=True,
                                 help_text='Photo verticale de préférence (format 4:5).')
    intro = models.TextField('introduction', help_text=DRAFT, default=(
        'Partie de peu, Saran Sidibé a bâti, à force de travail et de persévérance, une maison de joaillerie '
        'reconnue à Conakry. Son parcours est celui d’une femme qui n’a jamais laissé les obstacles décider à sa place.'))
    story = models.TextField('son histoire', help_text=DRAFT + ' Séparez les paragraphes par une ligne vide.', default=(
        'Rien n’était écrit d’avance. Sans héritage ni réseau, Saran a commencé avec peu de moyens, '
        'mais avec une certitude : le travail bien fait finit toujours par se voir.\n\n'
        'Il a fallu convaincre, apprendre, recommencer. Elle a appris le métier pièce par pièce, gagné la confiance '
        'de ses premières clientes une à une, et fait de chaque refus une raison de continuer.\n\n'
        'Aujourd’hui, à la tête de la Maison Bébé Saran, elle choisit elle-même l’or et les pierres de ses vitrines. '
        'Mais elle n’oublie pas d’où elle vient : chaque bijou porte un peu de cette détermination.\n\n'
        'À travers son parcours, elle veut montrer aux jeunes femmes de Guinée qu’aucun rêve n’est trop grand '
        'quand on refuse d’abandonner.'))
    quote = models.CharField('citation', max_length=300, help_text=DRAFT, default=(
        'On ne m’a rien donné. Tout ce que j’ai, je l’ai construit, et chaque femme peut en faire autant.'))
    photo_2 = models.ImageField('photo 2 (galerie)', upload_to='founder/', blank=True)
    photo_3 = models.ImageField('photo 3 (galerie)', upload_to='founder/', blank=True)
    instagram = models.URLField('Instagram personnel', blank=True)

    class Meta:
        verbose_name = 'fondatrice'
        verbose_name_plural = 'fondatrice'

    def __str__(self):
        return self.name

    @classmethod
    def get(cls):
        return cls.objects.first() or cls()

    @property
    def paragraphs(self):
        return [p.strip() for p in self.story.split('\n\n') if p.strip()]
