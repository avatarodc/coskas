# COSKAS — Gestion des cotisations

Application web de gestion des cotisations du **COSKAS** (Comité d'Organisation au Service du Khalif Ababacar SY) : membres, sections, activités, cotisations, paiements mobiles, dépenses, rapports et notifications.

Projet réalisé dans le cadre du mémoire de fin d'études — Master 2 Génie Logiciel, ISI Dakar.

> **English summary** — COSKAS is a full-stack contribution-management platform for a community organisation structured into national and local sections: members, activities, contributions (three calculation strategies), mobile-money payments (Wave / Orange Money via PayDunya), expenses, real-time dashboards and financial reports. Built with **Java 21 / Spring Boot 3.3** (multi-module Maven, JWT RS256, Spring Data JPA, Flyway, MySQL) and **Angular 18** (standalone components, signals, Tailwind). Final-year project, Master 2 Software Engineering, ISI Dakar.

---

## Fonctionnalités

| Module | Description |
|---|---|
| **Authentification** | Connexion par téléphone + mot de passe, JWT RS256 (access + refresh token), changement de mot de passe obligatoire à la première connexion, déconnexion après inactivité |
| **Rôles & portée** | `ADMIN`, `TRESORIER`, `SUPERVISEUR`, `COLLECTEUR`, `MEMBRE` — un collecteur ou superviseur ne voit que sa section |
| **Membres** | Fiches membres, catégories, rattachement aux sections (nationale → sections locales) |
| **Activités** | Types d'activité, activités nationales ou par section, statut et suivi de collecte |
| **Cotisations** | Génération des cotisations par activité selon 3 stratégies de calcul (fixe, variable, libre), ajustements et dispenses |
| **Paiements** | Wave et Orange Money (PayDunya), espèces, virement — quittances générées automatiquement |
| **Dépenses** | Saisie des dépenses par catégorie avec justificatif |
| **Tableau de bord** | Statistiques en temps réel via WebSocket, mauvais payeurs, paiements récents |
| **Rapports** | Rapports financiers par activité et par section |
| **Notifications** | SMS (Africa's Talking), WhatsApp (Twilio), e-mail — rappels de cotisation planifiés |
| **Audit** | Journal des actions sensibles |

## Stack technique

**Backend** — Java 21, Spring Boot 3.3, Spring Security (OAuth2 Resource Server / JWT), Spring Data JPA, Flyway, MySQL 8, WebSocket, Caffeine (cache), Bucket4j (rate limiting), iText (PDF), Apache POI (Excel), Springdoc OpenAPI, Lombok.

**Frontend** — Angular 18 (standalone components, signals), Tailwind CSS 3, Chart.js.

**Infra** — Docker / Docker Compose, Tomcat 10.1, déploiement Railway.

## Architecture

```
coskas/
├── apps/
│   ├── coskas-be/                 # Backend Maven multi-modules
│   │   ├── coskas-core/           # Enums, exceptions, réponses communes, utilitaires
│   │   ├── coskas-user/           # Utilisateurs, sections, sécurité, JWT, sessions
│   │   ├── coskas-payment/        # Passerelles de paiement (Strategy : Wave, OM, cash, virement)
│   │   ├── coskas-notif/          # Canaux de notification (SMS, WhatsApp, e-mail) + scheduler
│   │   ├── coskas-manager/        # Métier : membres, activités, cotisations, paiements, dépenses
│   │   └── coskas-web/            # Application Spring Boot : contrôleurs REST, config, migrations
│   └── coskas-fe/coskas-web/      # Frontend Angular
├── infra/
│   ├── dev-coskas/                # MySQL de développement (Docker)
│   ├── standalone-coskas/         # Déploiement autonome Tomcat + MySQL (Docker)
│   └── init-mysql.sql
├── Dockerfile                     # Build multi-étapes Angular → WAR → Tomcat
└── railway.json
```

Le frontend Angular est compilé puis embarqué dans le WAR Spring Boot (`coskas-web/src/main/resources/public/`) : une seule application est déployée.

## Démarrage en développement

### Prérequis

- Java 21 et Maven 3.9+
- Node.js 20+ et npm
- Docker Desktop (pour MySQL)

### Lancement rapide (Windows)

```bat
dev.bat
```

Le menu propose de lancer le backend, le frontend, les deux, ou d'initialiser une base MySQL locale.

### Lancement manuel

```bash
# 1. Base MySQL (port 3307)
cp infra/dev-coskas/.env.example infra/dev-coskas/.env
docker compose -f infra/dev-coskas/docker-compose.yml up -d

# 2. Backend (port 8080) — Flyway crée le schéma au démarrage
cd apps/coskas-be/coskas-web
mvn spring-boot:run -Dspring-boot.run.profiles=dev

# 3. Frontend (port 4200, proxy vers :8080)
cd apps/coskas-fe/coskas-web
npm install
npm start
```

| Service | URL |
|---|---|
| Application | http://localhost:4200 |
| API | http://localhost:8080 |
| Swagger UI | http://localhost:8080/swagger-ui.html |

### Comptes de démonstration

Après chargement de `apps/coskas-be/coskas-web/src/main/resources/imports/coskas-data.sql` — mot de passe commun : `Passer@123`

| Compte | Rôle |
|---|---|
| admin@coskas.sn | ADMIN |
| tresorier@coskas.sn | TRESORIER |
| superviseur@coskas.sn | SUPERVISEUR |
| collecteur.dk@coskas.sn | COLLECTEUR (section Dakar) |
| membre@coskas.sn | MEMBRE |

> Ces comptes sont réservés au développement. Ne jamais les charger en production.

## Build & déploiement

### Déploiement local autonome (Docker)

```powershell
.\build-and-deploy.ps1
```

Build Angular → WAR Spring Boot → `docker compose up` dans `infra/standalone-coskas` (http://localhost:8081).

### Image Docker / Railway

```bash
docker build -t coskas .
```

Le `Dockerfile` multi-étapes compile le frontend, le backend, puis lance le WAR sur Tomcat 10.1. Railway utilise ce même Dockerfile (`railway.json`), avec healthcheck sur `/actuator/health`.

## Configuration

Les secrets sont fournis par variables d'environnement (voir `infra/*/.env.example`). Les fichiers `.env` ne sont pas versionnés.

| Variable | Rôle |
|---|---|
| `ENVIRONMENT_PROFILES` | Profil Spring (`dev`, `prod`) |
| `DB_URL`, `DB_USERNAME`, `DB_PASSWORD` | Connexion MySQL (prod) |
| `RSA_JWK` | Clé RSA de signature des JWT (générée au 1er démarrage si absente) |
| `MAIL_HOST`, `MAIL_USERNAME`, `MAIL_PASSWORD` | SMTP |
| `SMS_PROVIDER`, `AT_USERNAME`, `AT_API_KEY` | SMS Africa's Talking (`simule` en dev) |
| `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN` | WhatsApp |
| `PAYDUNYA_MASTER_KEY`, `PAYDUNYA_PRIVATE_KEY`, `PAYDUNYA_TOKEN` | Paiements Wave / Orange Money |

## Base de données

Le schéma est versionné avec **Flyway** (`coskas-web/src/main/resources/db/migration`, V1 → V13) et appliqué automatiquement au démarrage.

## Auteur

**Mamadou GUEYE** — Master 2 Génie Logiciel, ISI Dakar

## Captures d'écran / Screenshots

> Les captures seront ajoutées ici. Pour en déposer une : placer l'image dans `docs/screenshots/` et l'appeler ci-dessous.
> *Screenshots will be added here. To add one: drop the image in `docs/screenshots/` and reference it below.*

<!--
![Tableau de bord](docs/screenshots/dashboard.png)
![Cotisations](docs/screenshots/cotisations.png)
-->
