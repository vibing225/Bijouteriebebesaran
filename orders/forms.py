from django import forms

from .models import Order


class CheckoutForm(forms.ModelForm):
    class Meta:
        model = Order
        fields = ['first_name', 'last_name', 'phone', 'email', 'delivery', 'district', 'address', 'payment_method', 'note']
        widgets = {
            'delivery': forms.RadioSelect,
            'payment_method': forms.RadioSelect,
            'note': forms.Textarea(attrs={'rows': 3, 'placeholder': 'Gravure, taille de bague, emballage cadeau…'}),
            'phone': forms.TextInput(attrs={'placeholder': '+224 6__ __ __ __', 'autocomplete': 'tel'}),
            'district': forms.TextInput(attrs={'placeholder': 'Kaloum, Dixinn, Ratoma…'}),
        }

    def clean(self):
        data = super().clean()
        if data.get('delivery') == 'conakry' and not data.get('address'):
            self.add_error('address', 'Merci d’indiquer une adresse de livraison.')
        return data
