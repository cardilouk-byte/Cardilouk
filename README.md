# OpenMarket

Marketplace + CMS (site builder) en Django + React. Projet scolaire.

## Lancer le backend

```bash
cd backend
python -m venv venv && source venv/bin/activate   # Windows: venv\Scripts\activate
pip install -r requirements.txt
python manage.py makemigrations accounts marketplace commissions cms wallets subscriptions notifications payments
python manage.py migrate
python manage.py shell < seed.py
python manage.py runserver
```

Admin: http://localhost:8000/admin/ (admin / admin123)

## Lancer le frontend

```bash
cd frontend
npm install
npm run dev
```

- http://localhost:5173/ : site public (theme + pages du CMS)
- http://localhost:5173/login : connexion (admin / admin123)
- http://localhost:5173/admin : dashboard admin

## Fonctionnalités

**Faz 1 - Admin Dashboard**
- Auth JWT + rôles (admin / seller / buyer)
- Pages + Page Editor (sections, aperçu live, publication)
- Theme Studio (couleurs, police, aperçu temps réel)
- Commissions (taux par type + calculateur)
- Marketplace (produits, commandes, commission automatique)

**Faz 2 - Visual Builder**
- Drag & drop des sections (dnd-kit)
- Aperçu vivant + panneau de configuration

**Faz 3 - Finans & Notifications**
- Portefeuille vendeur (solde, transactions, demande de retrait)
- Retraits: approbation / refus par l'admin
- Abonnements vendeurs (plans, débit du portefeuille)
- Centre de notifications (ventes, paiements, retraits)

**Faz 4 - Peman & Deploy**
- MonCash (checkout + webhook) et Stripe Checkout + webhook
- Mode simulation en dev: POST /api/payments/{id}/simulate/
- Déploiement: docker compose up --build (PostgreSQL + Gunicorn + Nginx)

## API

- POST /api/auth/token/, /register/, GET /me/
- /api/marketplace/products/, /orders/, /categories/
- /api/commissions/rules/
- /api/cms/pages/, /sections/, /themes/
- /api/builder/public-config/
- GET /api/wallets/wallet/, /transactions/, CRUD /payouts/ (+ /approve, /reject admin)
- GET /api/subscriptions/plans/, POST /subscriptions/subs/subscribe/
- /api/notifications/ (+ /{id}/read/, /mark-all-read/)
- POST /api/payments/intents/, /{id}/simulate/, /moncash/webhook/, /stripe/webhook/

## Production

Voir backend/README.md pour les variables d'environnement (MonCash, Stripe, secret key, PostgreSQL).

## Reste (améliorations futures)

- Vérification de signature stricte des webhooks (Stripe signature, re-vérification MonCash API)
- Tests automatisés, CI, backups, HTTPS/SSL, rate limiting, 2FA
