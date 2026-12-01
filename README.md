# Bébé Saran — Haute Joaillerie (démo Django)

This is a demo online shop for **Bijouterie Bébé Saran** in Conakry. Online payment is **switched off**: an order is saved with the status *« En attente de paiement »*.

## Run it in VS Code (Windows)

1. Open the `bebe_saran` folder in VS Code (File → Open Folder).
2. Open a terminal (Ctrl + `) and create the environment:

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
```

   If PowerShell blocks the activation step, run this once:

```powershell
Set-ExecutionPolicy -Scope CurrentUser RemoteSigned
```

3. Create the database, load the demo jewellery and create an admin account:

```powershell
python manage.py migrate
python manage.py seed_shop
python manage.py createsuperuser
```

4. Start the site:

```powershell
python manage.py runserver
```

   - Site: http://127.0.0.1:8000/
   - Admin (products, photos, orders, boutiques): http://127.0.0.1:8000/admin/

5. In VS Code, select the interpreter `.venv\Scripts\python.exe`: Ctrl+Shift+P → "Python: Select Interpreter".

## Structure

| Folder | Role |
|---|---|
| `saran/` | Settings (`settings.py`: shop name, WhatsApp, `PAYMENTS_ENABLED`) and URLs |
| `shop/` | Categories, jewellery, boutiques, catalogue with filters, `seed_shop` command |
| `cart/` | Session-based cart |
| `orders/` | Order form, confirmation page, admin |
| `templates/` | All the pages (`base.html`, `partials/`, `shop/`, `cart/`, `orders/`) |
| `static/css/style.css` | All the design (colour variables at the top of the file) |
| `static/img/jewels/` | Gold illustrations shown when a product has no photo |

## Customising

- **Real photos**: in the admin, open a piece of jewellery and fill in "photo principale". The photo replaces the illustration automatically.
- **WhatsApp number, phone, social links**: the `STORE` block in `saran/settings.py`.
- **Colours and fonts**: the variables in `:root` at the top of `static/css/style.css`.
- **Boutique addresses**: in the admin, under "Boutiques". The demo addresses are made up.
- **Reload the catalogue from scratch**: `python manage.py seed_shop --reset`

## Turning payments on later

1. Integrate Orange Money / MTN MoMo (or a card provider such as CinetPay or PayDunya).
2. In `orders/views.py`, replace the `# --- PAIEMENT EN ATTENTE ---` block with a redirect to the payment provider.
3. Set `PAYMENTS_ENABLED = True` in `settings.py`.

## Before putting it online

`DEBUG = False`, a new `SECRET_KEY`, `ALLOWED_HOSTS`, `python manage.py collectstatic`, and a real database (PostgreSQL).
