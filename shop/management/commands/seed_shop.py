"""Remplit la boutique avec des bijoux de démonstration.

    python manage.py seed_shop          # ajoute / met à jour
    python manage.py seed_shop --reset  # vide d'abord le catalogue
"""
from decimal import Decimal

from django.core.management.base import BaseCommand
from django.utils.text import slugify

from shop.models import Boutique, Category, Product

CATEGORIES = [
    ('Colliers', 'necklace', 'L’éclat qui encadre le visage'),
    ('Bagues', 'ring', 'Un geste, une promesse'),
    ('Boucles d’oreilles', 'earrings', 'La lumière à chaque mouvement'),
    ('Bracelets', 'bracelet', 'L’or au creux du poignet'),
    ('Parures', 'set', 'Des ensembles pensés comme un tout'),
    ('Mariage', 'bands', 'Pour le plus beau des jours'),
]

# (nom, catégorie, prix, carat, métal, pierres, poids, art, vedette, nouveau, description)
PRODUCTS = [
    ('Parure Reine de Kaloum', 'Parures', 46_500_000, 22, 'yellow', 'Diamants 1,20 ct', '68.40', 'set', True, False,
     'Collier, boucles d’oreilles et bracelet en or 22 carats, rehaussés de diamants. La pièce signature de la maison.'),
    ('Collier Soleil du Fouta', 'Colliers', 18_900_000, 21, 'yellow', '', '32.10', 'necklace', True, True,
     'Un plastron d’or ciselé à la main, inspiré des bijoux de cérémonie peuls.'),
    ('Solitaire Éternité', 'Bagues', 24_000_000, 18, 'white', 'Diamant 1,00 ct · VS1', '4.20', 'ring', True, False,
     'Un diamant d’un carat serti sur un anneau d’or blanc. La demande en mariage par excellence.'),
    ('Bracelet Jonc Niger', 'Bracelets', 9_750_000, 24, 'yellow', '', '21.00', 'bracelet', True, True,
     'Jonc massif en or pur 24 carats, finition miroir.'),
    ('Créoles Lumière', 'Boucles d’oreilles', 4_200_000, 18, 'yellow', '', '6.80', 'earrings', False, True,
     'Créoles légères, parfaites du matin au soir.'),
    ('Pendants Goutte d’Or', 'Boucles d’oreilles', 7_900_000, 21, 'rose', 'Diamants 0,30 ct', '8.50', 'earrings', False, True,
     'Une goutte d’or rose qui capte la lumière à chaque mouvement.'),
    ('Alliances Duo Infini', 'Mariage', 12_400_000, 18, 'yellow', '', '11.60', 'bands', False, True,
     'Le duo d’alliances assorties, gravure offerte.'),
    ('Bague Cocktail Saran', 'Bagues', 15_600_000, 22, 'yellow', 'Émeraude & diamants', '9.30', 'ring', False, True,
     'Une émeraude centrale entourée d’un halo de diamants.'),
    ('Collier Rivière', 'Colliers', 32_000_000, 18, 'white', 'Diamants 3,10 ct', '18.20', 'necklace', False, False,
     'Une rivière de diamants sur or blanc, pour les grandes soirées.'),
    ('Bracelet Maille Royale', 'Bracelets', 13_200_000, 21, 'yellow', '', '27.40', 'bracelet', False, False,
     'Maille gourmette travaillée, fermoir sécurisé.'),
    ('Parure Nuit de Noces', 'Mariage', 38_700_000, 22, 'yellow', 'Diamants 0,80 ct', '54.00', 'set', False, True,
     'La parure complète de la mariée : collier, boucles, bracelet et bague.'),
    ('Chaîne Fine Dubaï', 'Colliers', 3_600_000, 18, 'yellow', '', '5.10', 'necklace', False, False,
     'La chaîne du quotidien, importée de Dubaï.'),
    ('Bague Rose Tendresse', 'Bagues', 5_800_000, 18, 'rose', 'Diamant 0,15 ct', '3.40', 'ring', False, False,
     'Délicate et moderne, en or rose 18 carats.'),
    ('Boucles Constellation', 'Boucles d’oreilles', 11_300_000, 18, 'white', 'Diamants 0,60 ct', '5.90', 'earrings', False, False,
     'Une pluie de diamants sur or blanc.'),
    ('Parure Héritage 24K', 'Parures', 58_000_000, 24, 'yellow', '', '96.00', 'set', False, False,
     'Or pur 24 carats, une pièce de transmission, de mère en fille.'),
    ('Jonc Duo Or Blanc', 'Bracelets', 8_400_000, 18, 'white', '', '14.20', 'bracelet', False, False,
     'Deux joncs entrelacés, or blanc poli.'),
]

BOUTIQUES = [
    ('Boutique Kaloum', 'Kaloum', 'Centre-ville, Conakry (adresse à confirmer)', '+224 600 00 00 01'),
    ('Boutique Ratoma', 'Ratoma', 'Route Le Prince, Conakry (adresse à confirmer)', '+224 600 00 00 02'),
]


class Command(BaseCommand):
    help = 'Ajoute des catégories, bijoux et boutiques de démonstration.'

    def add_arguments(self, parser):
        parser.add_argument('--reset', action='store_true', help='Supprime le catalogue existant avant de le recréer.')

    def handle(self, *args, reset=False, **options):
        if reset:
            Product.objects.all().delete()
            Category.objects.all().delete()
            Boutique.objects.all().delete()

        cats = {}
        for i, (name, art, tagline) in enumerate(CATEGORIES):
            cats[name], _ = Category.objects.update_or_create(
                slug=slugify(name), defaults={'name': name, 'art': art, 'tagline': tagline, 'order': i})

        for i, (name, cat, price, carat, metal, stones, weight, art, featured, new, desc) in enumerate(PRODUCTS, 1):
            Product.objects.update_or_create(slug=slugify(name), defaults={
                'name': name, 'category': cats[cat], 'reference': f'BS-{1000 + i}', 'price': price,
                'carat': carat, 'metal': metal, 'stones': stones, 'weight': Decimal(weight), 'art': art,
                'is_featured': featured, 'is_new': new, 'description': desc, 'stock': 3,
            })

        for i, (name, district, address, phone) in enumerate(BOUTIQUES):
            Boutique.objects.update_or_create(name=name, defaults={
                'district': district, 'address': address, 'phone': phone, 'order': i})

        self.stdout.write(self.style.SUCCESS(
            f'{len(CATEGORIES)} catégories, {len(PRODUCTS)} bijoux et {len(BOUTIQUES)} boutiques prêts.'))
