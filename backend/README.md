# Backend — OpenMarket

## Lancer

```bash
python -m venv venv && source venv/bin/activate
pip install -r requirements.txt
python manage.py makemigrations accounts marketplace commissions cms wallets subscriptions notifications payments
python manage.py migrate
python manage.py shell < seed.py
python manage.py runserver
```

Admin: http://localhost:8000/admin/ (admin / admin123)

## Paiements en production

Variables d'environnement:

- MONCASH_CLIENT_ID / MONCASH_CLIENT_SECRET / MONCASH_ENV=sandbox|live
- STRIPE_SECRET_KEY / STRIPE_WEBHOOK_SECRET
- SITE_URL (URL du frontend)
- DJANGO_DEBUG=0, DJANGO_SECRET_KEY, DATABASE_URL (PostgreSQL)

Webhooks a enregistrer chez les fournisseurs:

- MonCash: POST /api/payments/moncash/webhook/
- Stripe: POST /api/payments/stripe/webhook/ (evenement checkout.session.completed)

En dev, POST /api/payments/{id}/simulate/ simule un paiement reussi (DEBUG uniquement).
