# ScolarPay CI

Plateforme SaaS de gestion des frais scolaires et suivi de paiements pour les écoles en Côte d'Ivoire.

## Stack technique

| Couche       | Technologie                              |
|-------------|------------------------------------------|
| Frontend     | Next.js 14 (App Router) + Tailwind CSS   |
| Backend      | FastAPI (Python)                         |
| Base de données | PostgreSQL via Supabase               |
| Paiement     | CinetPay (MTN / Orange / Moov Money)     |
| Automatisation | n8n (reçus PDF + WhatsApp)             |
| Déploiement  | Render (backend) + Vercel (frontend)     |

---

## Structure du projet

```
.
├── backend/          # API FastAPI
│   ├── app/
│   │   ├── api/v1/endpoints/   # auth, élèves, paiements, webhooks
│   │   ├── core/               # config, sécurité, database
│   │   ├── models/             # ORM SQLAlchemy
│   │   ├── schemas/            # Pydantic
│   │   └── services/           # CinetPay, PDF
│   └── requirements.txt
├── frontend/         # Next.js App Router
│   ├── app/
│   │   ├── (admin)/            # Dashboard, élèves, paiements
│   │   ├── (parent)/           # Mon compte + paiement mobile
│   │   └── auth/login/
│   ├── components/
│   └── lib/                    # api axios + zustand store
├── database/
│   ├── migrations/001_initial_schema.sql
│   └── seeds/001_demo_data.sql
└── n8n/              # Workflows JSON importables dans n8n
    ├── workflow_recu_paiement.json
    └── workflow_rappel_arrieres.json
```

---

## Lancement rapide (développement)

### 1. Base de données (Supabase)

1. Créer un projet sur [supabase.com](https://supabase.com)
2. Exécuter `database/migrations/001_initial_schema.sql` dans l'éditeur SQL Supabase
3. Optionnel : exécuter `database/seeds/001_demo_data.sql` pour des données de test

### 2. Backend FastAPI

```bash
cd backend
python -m venv .venv
# Windows :
.venv\Scripts\activate
pip install -r requirements.txt

# Copier et remplir les variables d'environnement
copy .env.example .env

# Lancer
uvicorn app.main:app --reload
# Swagger UI : http://localhost:8000/docs
```

### 3. Frontend Next.js

```bash
cd frontend
npm install

# Copier les variables
copy .env.local.example .env.local
# Éditer NEXT_PUBLIC_API_URL si nécessaire

npm run dev
# http://localhost:3000
```

### 4. n8n (automatisation)

1. Créer un compte sur [n8n.io](https://n8n.io) (cloud gratuit) ou installer en local
2. Importer les fichiers JSON depuis `n8n/`
3. Configurer les variables d'environnement dans n8n :
   - `SCOLARYPAY_API_URL`
   - `WHATSAPP_API_URL` (Green API, Twilio, etc.)
   - `FRONTEND_URL`

---

## Déploiement (Render + Vercel)

### Backend → Render

1. Pousser le code sur GitHub
2. Créer un **Web Service** sur Render
   - Runtime : Python
   - Build : `pip install -r requirements.txt`
   - Start : `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
3. Renseigner toutes les variables d'environnement (cf. `backend/.env.example`)
4. Le fichier `backend/render.yaml` peut être utilisé pour l'IaC Render

### Frontend → Vercel

```bash
npm i -g vercel
cd frontend
vercel --prod
# Renseigner NEXT_PUBLIC_API_URL = URL Render du backend
```

---

## Intégration CinetPay (Mobile Money)

1. Créer un compte sur [cinetpay.com](https://cinetpay.com)
2. Récupérer `API_KEY`, `SITE_ID`, `SECRET_KEY`
3. Configurer `CINETPAY_NOTIFY_URL` = `https://votre-api.onrender.com/api/v1/webhooks/cinetpay`
4. Tester avec le sandbox CinetPay avant la mise en production

---

## Feuille de route MVP

- [x] Phase 1 : Schéma PostgreSQL (Supabase)
- [x] Phase 2 : Backend FastAPI (auth, élèves, paiements, webhooks)
- [x] Phase 3 : Frontend Next.js (dashboard admin + vue parent mobile)
- [x] Phase 4 : Workflows n8n (reçus PDF + rappels WhatsApp)
- [x] Phase 5 : Guide déploiement Render + Vercel

**Prochaines itérations :**
- Génération de reçus PDF (ReportLab) directement dans FastAPI
- Export Excel des encaissements par classe
- Tableau de bord analytique avancé (Recharts)
- Application mobile React Native (parent)
- Multi-tenancy complet (isolation par école)
