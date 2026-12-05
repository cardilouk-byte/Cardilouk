# OpenMarket

Marketplace + CMS (site builder) en Django + React. Projet scolaire.

## Lancer le backend

```bash
cd backend
python -m venv venv && source venv/bin/activate   # Windows: venv\Scripts\activate
pip install -r requirements.txt
python manage.py makemigrations accounts marketplace commissions cms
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
- http://localhost:5173/login : connexion
- http://localhost:5173/admin : dashboard admin (Pages, Page Editor, Theme Studio, Commissions, Marketplace)

## API

- POST /api/auth/token/ (JWT), /api/auth/register/, /api/auth/me/
- /api/marketplace/products/, /orders/, /categories/ (commission automatique sur les orders)
- /api/commissions/rules/
- /api/cms/pages/, /sections/, /themes/
- /api/builder/public-config/

## Statut

Fait: auth JWT + roles, marketplace (produits/commandes + commission auto), regles de commission, CMS (themes/pages/sections), site public dynamique, dashboard admin complet.

Reste (phases 2-4): drag & drop avance, wallets/payouts, abonnements, messagerie, notifications, paiements reels (MonCash/Stripe), docker/nginx en production.
