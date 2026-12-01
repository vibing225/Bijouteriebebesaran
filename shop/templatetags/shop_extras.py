from urllib.parse import quote

from django import template

register = template.Library()


@register.filter
def gnf(value):
    """46500000 -> '46 500 000 GNF' (espaces insécables)."""
    try:
        n = int(value)
    except (TypeError, ValueError):
        return value
    return f'{n:,}'.replace(',', ' ') + ' GNF'


@register.simple_tag
def whatsapp_link(number, text=''):
    return f'https://wa.me/{number}?text={quote(text)}'


@register.simple_tag(takes_context=True)
def query_replace(context, **kwargs):
    """Garde les filtres actuels de l'URL et remplace seulement ceux donnés."""
    params = context['request'].GET.copy()
    for key, val in kwargs.items():
        if val in (None, ''):
            params.pop(key, None)
        else:
            params[key] = val
    encoded = params.urlencode()
    return f'?{encoded}' if encoded else '?'
