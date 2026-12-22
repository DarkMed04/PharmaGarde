<div align="center">
  <img src="src/app/icon.svg" alt="Logo PharmaGard" width="84" height="84" />

  <h1>PharmaGard</h1>

  <p>
    <strong>Annuaire web trilingue des pharmacies de garde de nuit à Laâyoune, Maroc.</strong><br />
    Architecture légère sans base de données, planification automatique par date et panneau d'administration sécurisé.
  </p>

  <p>
    <img src="https://img.shields.io/badge/Next.js-App_Router-b89670?style=for-the-badge&logo=nextdotjs&logoColor=cfc7b8&labelColor=063b35" alt="Next.js" />
    <img src="https://img.shields.io/badge/React-Client_%26_Server-b89670?style=for-the-badge&logo=react&logoColor=cfc7b8&labelColor=063b35" alt="React" />
    <img src="https://img.shields.io/badge/TypeScript-Strict-b89670?style=for-the-badge&logo=typescript&logoColor=cfc7b8&labelColor=063b35" alt="TypeScript" />
    <img src="https://img.shields.io/badge/Tailwind_CSS-UI-b89670?style=for-the-badge&logo=tailwindcss&logoColor=cfc7b8&labelColor=063b35" alt="Tailwind CSS" />
  </p>
  <p>
    <img src="https://img.shields.io/badge/i18n-AR_%7C_FR_%7C_EN-b89670?style=for-the-badge&labelColor=063b35" alt="Trilingue AR FR EN" />
    <img src="https://img.shields.io/badge/Stockage-JSON-b89670?style=for-the-badge&logo=json&logoColor=cfc7b8&labelColor=063b35" alt="Stockage JSON" />
    <img src="https://img.shields.io/badge/D%C3%A9ploiement-Vercel-b89670?style=for-the-badge&logo=vercel&logoColor=cfc7b8&labelColor=063b35" alt="Vercel" />
  </p>
</div>

---

## Table des matières

1. [Présentation](#présentation)
2. [Fonctionnalités](#fonctionnalités)
3. [Identité visuelle](#identité-visuelle)
4. [Stack technique](#stack-technique)
5. [Architecture du projet](#architecture-du-projet)
6. [Modèle de données et rotation automatique](#modèle-de-données-et-rotation-automatique)
7. [Référence API](#référence-api)
8. [Sécurité de l'espace d'administration](#sécurité-de-lespace-dadministration)
9. [Installation en local](#installation-en-local)
10. [Mise à jour hebdomadaire des gardes](#mise-à-jour-hebdomadaire-des-gardes)
11. [Déploiement sur Vercel](#déploiement-sur-vercel)
12. [Évolutions prévues](#évolutions-prévues)
13. [Avertissement et auteur](#avertissement-et-auteur)

---

## Présentation

**PharmaGard** est une application web moderne conçue pour permettre aux habitants et visiteurs de **Laâyoune** de trouver rapidement les pharmacies de garde de nuit ouvertes, de les appeler en un clic ou d'ouvrir l'itinéraire Google Maps.

Le projet repose volontairement sur un **stockage JSON versionné dans le dépôt** (`src/data/`) afin d'éviter la surcharge, la latence et les contraintes réseau d'une base de données externe (PostgreSQL, Prisma ou autre service tiers). La rotation des pharmacies de garde se fait automatiquement côté serveur selon la date courante au fuseau horaire du Maroc (`Africa/Casablanca`).

---

## Fonctionnalités

### Interface publique (`/[locale]`)

* **Bascule Garde de nuit / Toutes les pharmacies** via une barre de navigation flottante en bas d'écran (`NIGHT` / `ALL`).
* **Support trilingue complet** avec `next-intl` : arabe (`ar`, mode RTL), français (`fr`) et anglais (`en`).
* **Recherche instantanée** par nom arabe, nom français, quartier ou adresse, avec bouton d'effacement rapide.
* **Géolocalisation ("Plus proche")** utilisant la distance calculée dans `src/lib/geo.ts`. Les pharmacies dont les coordonnées valent `(0, 0)` sont ignorées proprement et un message localisé informe l'utilisateur si aucune coordonnée valide n'est encore renseignée.
* **Actions directes** sur chaque carte : appel téléphonique (`tel:`) et ouverture d'itinéraire Google Maps (par coordonnées GPS lorsqu'elles sont renseignées, ou par requête d'adresse sinon).
* **Mode sombre / mode clair** mémorisé dans `localStorage` sous la clé `pharmagard-theme`, avec animation de transition fluide (`theme-animating`), fond ambiant (`AmbientBackground`) et transitions soignées (`GlitchTransition`).
* **Actualisation dynamique** : la page d'accueil est rendue côté serveur (`force-dynamic`) pour afficher immédiatement la garde du jour.

### Panneau d'administration (`/[locale]/admin`)

* **Accès protégé côté serveur** : aucune donnée ni composant d'administration n'est transmis tant que la session n'est pas validée.
* **Planification par date** (`schedule`) permettant de préparer la liste de la semaine entière en sélectionnant jusqu'à **4 pharmacies par jour** (`MAX_DUTY_PHARMACIES = 4`).
* **Gestion des pharmacies de secours (`nightShiftIds`)** affichées automatiquement si la date du jour n'est pas définie dans le planning.
* **Ajout et suppression manuels** de pharmacies personnalisées (`customPharmacies`) absentes du répertoire de base.
* **Export pratique** : sauvegarde directe dans `src/data/duty.json` en développement local (`Save local`), copie instantanée dans le presse-papiers (`Copy JSON`) et téléchargement du fichier (`Download`).
* **Aperçu JSON en temps réel** et bouton de déconnexion sécurisé (`Logout`).

---

## Identité visuelle

L'interface adopte une esthétique en verre dépoli (*liquid glass*) sombre par défaut, déclinée également en mode clair. Les icônes et badges de cette documentation reprennent directement les trois couleurs principales du logo (`src/app/icon.svg`).

| Rôle | Couleur | Code |
| :--- | :--- | :--- |
| Fond principal et icône | ![Vert Émeraude](https://img.shields.io/badge/Vert_%C3%89meraude-063b35?style=flat-square&labelColor=063b35) | `#063b35` |
| Texte principal et boutons primaires | ![Crème Chaud](https://img.shields.io/badge/Cr%C3%A8me_Chaud-cfc7b8?style=flat-square&labelColor=063b35) | `#cfc7b8` |
| Accent et détails secondaires | ![Or Sable](https://img.shields.io/badge/Or_Sable-b89670?style=flat-square&labelColor=063b35) | `#b89670` |

---

## Stack technique

| Couche | Technologie | Rôle |
| :--- | :--- | :--- |
| Framework | Next.js (App Router) | Rendu serveur dynamique (`SSR`), routes API et routage internationalisé |
| Langage | TypeScript | Typage strict côté client, serveur et API |
| Interface | React & Tailwind CSS | Composants modulaires, design adaptatif mobile et effets *glassmorphism* |
| Icônes | `lucide-react` | Icônes vectorielles cohérentes sur toute l'interface |
| Internationalisation | `next-intl` | Traductions `ar` / `fr` / `en` et gestion RTL/LTR |
| Stockage | Fichiers JSON (`src/data/`) | Annuaire de base et calendrier des gardes versionnés dans Git |
| Sécurité | `node:crypto` & cookies `HttpOnly` | Vérification `timingSafeEqual` et signature de session `HMAC-SHA256` |
| Hébergement | Vercel | Déploiement continu à chaque `git push` sur `main` |

---

## Architecture du projet

```text
PharmaGarde/
├── src/
│   ├── app/
│   │   ├── [locale]/
│   │   │   ├── admin/
│   │   │   │   └── page.tsx          # Portail admin (Server Component protégé, noindex)
│   │   │   ├── map/
│   │   │   │   └── page.tsx          # Redirection temporaire vers /[locale]
│   │   │   ├── layout.tsx            # Mise en page racine par langue
│   │   │   └── page.tsx              # Page d'accueil dynamique (force-dynamic)
│   │   ├── api/
│   │   │   ├── admin/
│   │   │   │   ├── duty/route.ts     # Lecture/écriture sécurisée de duty.json
│   │   │   │   ├── login/route.ts    # Connexion admin + limitation de tentatives
│   │   │   │   └── logout/route.ts   # Déconnexion et suppression du cookie
│   │   │   └── pharmacies/
│   │   │       └── route.ts          # API publique filtrable des pharmacies
│   │   ├── globals.css               # Variables CSS, thèmes sombre/clair et styles glass
│   │   └── icon.svg                  # Icône vectorielle officielle (#063b35 / #cfc7b8 / #b89670)
│   ├── components/
│   │   ├── AdminClient.tsx           # Interface d'édition du planning et d'export JSON
│   │   ├── AdminLoginForm.tsx        # Formulaire d'authentification administrateur
│   │   ├── AmbientBackground.tsx     # Arrière-plan lumineux ambiant
│   │   ├── GlitchTransition.tsx      # Effets de transition visuelle
│   │   ├── HomeClient.tsx            # Recherche, géolocalisation, thème et navigation
│   │   ├── LanguageSwitcher.tsx      # Sélecteur AR / FR / EN
│   │   ├── PharmacyCard.tsx          # Carte individuelle (statut, appel, itinéraire)
│   │   └── StackedCardsList.tsx      # Liste des cartes et état vide localisé
│   ├── data/
│   │   ├── duty.json                 # Planning des gardes, fallback et ajouts manuels
│   │   └── pharmacies.json           # Répertoire de base des pharmacies de Laâyoune
│   ├── i18n/                         # Configuration next-intl
│   ├── lib/
│   │   ├── admin-auth.ts             # Validation du secret, tokens HMAC et cookies
│   │   ├── geo.ts                    # Calcul des distances (calculateDistanceKm)
│   │   └── pharmacy-store.ts         # Lecture, normalisation et résolution de la garde active
│   ├── messages/
│   │   ├── ar.json                   # Traductions arabes
│   │   ├── en.json                   # Traductions anglaises
│   │   └── fr.json                   # Traductions françaises
│   └── middleware.ts                 # Routage des locales via next-intl
├── .gitignore
├── next.config.ts
├── package.json
├── postcss.config.mjs
└── tsconfig.json
```

---

## Modèle de données et rotation automatique

### Structure de `src/data/duty.json`

```json
{
  "updatedAt": "2026-12-21",
  "nightShiftIds": [
    "ph-farouk",
    "ph-internationale",
    "ph-mekka",
    "ph-wifaq"
  ],
  "schedule": {
    "2026-12-21": [
      "ph-farouk",
      "ph-internationale",
      "ph-mekka",
      "ph-wifaq"
    ]
  },
  "customPharmacies": []
}
```

### Logique de résolution (`src/lib/pharmacy-store.ts`)

1. `getMoroccoDateKey()` génère la date courante au format `YYYY-MM-DD` avec le fuseau **`Africa/Casablanca`**.
2. `resolveActiveDuty()` recherche d'abord la clé correspondante dans `schedule`.
   * Si une entrée valide existe pour la date du jour, elle est activée (`source: "schedule"`).
   * Sinon, le système bascule automatiquement sur `nightShiftIds` (`source: "fallback"`).
3. `mergePharmacies()` fusionne `customPharmacies` et `pharmacies.json` sans doublon sur l'identifiant `id`.
4. En développement (`NODE_ENV === "development"`), `readDutyConfig()` relit `src/data/duty.json` sur le disque à chaque requête afin de refléter immédiatement les modifications locales. En production, elle utilise la version intégrée au build Vercel.

---

## Référence API

| Méthode | Route | Accès | Description |
| :---: | :--- | :---: | :--- |
| ![GET](https://img.shields.io/badge/GET-063b35?style=flat-square&labelColor=063b35) | `/api/pharmacies` | ![Public](https://img.shields.io/badge/Public-cfc7b8?style=flat-square&labelColor=cfc7b8) | Retourne les pharmacies avec le booléen `isOnDuty`. Paramètres optionnels : `?duty=true` (ou `?onDuty=true`), `?date=YYYY-MM-DD`, `?q=texte`. |
| ![POST](https://img.shields.io/badge/POST-b89670?style=flat-square&labelColor=b89670) | `/api/admin/login` | ![Public](https://img.shields.io/badge/Public-cfc7b8?style=flat-square&labelColor=cfc7b8) | Vérifie `{"password": "..."}` contre `ADMIN_SECRET` et crée le cookie de session signé. |
| ![POST](https://img.shields.io/badge/POST-b89670?style=flat-square&labelColor=b89670) | `/api/admin/logout` | ![Session](https://img.shields.io/badge/Session-063b35?style=flat-square&labelColor=063b35) | Révoque immédiatement le cookie `pg_admin_session` (`maxAge: 0`). |
| ![GET](https://img.shields.io/badge/GET-063b35?style=flat-square&labelColor=063b35) | `/api/admin/duty` | ![Protégé](https://img.shields.io/badge/Prot%C3%A9g%C3%A9-063b35?style=flat-square&labelColor=063b35) | Retourne la configuration normalisée de `duty.json` (cookie valide ou en-tête `x-admin-secret`). |
| ![POST](https://img.shields.io/badge/POST-b89670?style=flat-square&labelColor=b89670) | `/api/admin/duty` | ![Local](https://img.shields.io/badge/Local_dev-b89670?style=flat-square&labelColor=b89670) | Enregistre `duty.json` sur le disque uniquement lorsque `NODE_ENV === "development"`. Retourne `403` en production. |

### Exemple de réponse `GET /api/pharmacies?duty=true`

```json
{
  "updatedAt": "2026-12-21",
  "source": "schedule",
  "count": 4,
  "pharmacies": [
    {
      "id": "ph-farouk",
      "nameAr": "صيدلية الفاروق",
      "nameFr": "Pharmacie El Farouk",
      "district": "...",
      "address": "...",
      "phone": "+212528...",
      "normalHours": "...",
      "lat": 0,
      "lng": 0,
      "isOnDuty": true
    }
  ]
}
```

---

## Sécurité de l'espace d'administration

La page `/[locale]/admin` et les routes `/api/admin/*` appliquent plusieurs couches de protection côté serveur (`src/lib/admin-auth.ts`) :

* **Absence totale de secret côté client** : `ADMIN_SECRET` n'utilise jamais le préfixe `NEXT_PUBLIC_`.
* **Comparaison à temps constant** : les empreintes SHA-256 du mot de passe saisi et de `ADMIN_SECRET` sont comparées via `timingSafeEqual`.
* **Session signée** : le jeton stocké dans le cookie `pg_admin_session` contient une date d'expiration (12 heures) signée en `HMAC-SHA256`, avec les attributs `HttpOnly`, `SameSite=Lax` et `Secure` en production.
* **Limitation des tentatives (rate limiting)** : blocage temporaire (`429`) après **5 échecs** par adresse IP sur une fenêtre de **15 minutes**, accompagné d'un délai de réponse de `400 ms` à chaque mot de passe erroné.
* **Non-indexation SEO** : la page d'administration déclare `robots: { index: false, follow: false }`.
* **Protection en production** : `POST /api/admin/duty` refuse toute écriture disque hors environnement `development`.

---

## Installation en local

### Prérequis

* Node.js (version LTS récente)
* `npm`
* Git

### Étapes

1. **Cloner le dépôt**
   ```bash
   git clone [https://github.com/DarkMed04/PharmaGarde.git](https://github.com/DarkMed04/PharmaGarde.git)
   cd PharmaGarde
   ```

2. **Installer les dépendances**
   ```bash
   npm install
   ```

3. **Configurer l'environnement**

   Générer un secret robuste :
   ```bash
   openssl rand -hex 24
   ```

   Créer un fichier `.env` à la racine du projet :
   ```env
   ADMIN_SECRET="collez-le-secret-genere-ici"
   ```

   Le fichier `.env` est exclu du suivi Git via `.gitignore` et ne doit jamais être commité.

4. **Lancer le serveur de développement**
   ```bash
   npm run dev
   ```

   * Interface publique : `http://localhost:3000/ar`, `http://localhost:3000/fr`, `http://localhost:3000/en`
   * Panneau d'administration : `http://localhost:3000/ar/admin`

5. **Vérifier le typage et compiler pour la production**
   ```bash
   rm -rf .next && npx next typegen && npx tsc --noEmit && npm run build
   ```

---

## Mise à jour hebdomadaire des gardes

Le système fonctionne sans base de données grâce à deux flux rapides :

### Depuis votre ordinateur (en local)

1. Ouvrir `http://localhost:3000/ar/admin` et se connecter avec `ADMIN_SECRET`.
2. Pour chaque date de la semaine, sélectionner les pharmacies de garde (maximum 4).
3. Cliquer sur **Save local** pour mettre à jour `src/data/duty.json`.
4. Pousser la modification sur GitHub (`git add src/data/duty.json && git commit -m "Update weekly duty schedule" && git push`). Vercel redéploie automatiquement le site.

### Depuis un téléphone ou n'importe quel navigateur (sur Vercel)

1. Ouvrir `/ar/admin` sur le site déployé et se connecter avec `ADMIN_SECRET`.
2. Composer le planning de la semaine (ou de la soirée), puis cliquer sur **Copy JSON** (ou **Download**).
3. Ouvrir `src/data/duty.json` sur GitHub, cliquer sur **Edit**, coller le JSON puis valider avec **Commit changes**.
4. Vercel détecte le commit et met le site à jour en moins d'une minute.

---

## Déploiement sur Vercel

1. Désactiver **GitHub Pages** dans `Settings > Pages` du dépôt si un ancien déploiement statique est encore actif.
2. Importer `DarkMed04/PharmaGarde` dans Vercel avec le preset **Next.js** par défaut.
3. Ajouter la variable d'environnement **`ADMIN_SECRET`** (sans le préfixe `NEXT_PUBLIC_`) dans `Settings > Environment Variables`, avec un secret différent de celui utilisé lors des tests locaux.
4. Lancer le déploiement. À chaque nouveau `push` sur la branche `main`, Vercel reconstruit et publie l'application automatiquement.

*Note technique : Next.js peut afficher un avertissement indiquant que la convention de fichier `middleware` est dépréciée au profit de `proxy`. Cet avertissement n'empêche ni le build ni le bon fonctionnement du routage multilingue en production.*

---

## Évolutions prévues

* **Renseignement des coordonnées GPS (`lat`, `lng`)** pour l'ensemble des pharmacies de Laâyoune afin d'activer pleinement le tri par proximité et les marqueurs géographiques.
* **Page carte interactive (`/[locale]/map`)** en remplacement de la redirection actuelle vers la page d'accueil.
* **Synchronisation en un clic depuis `/admin` vers GitHub** via l'API REST GitHub (Fine-grained Personal Access Token) pour éviter le copier-coller manuel de `duty.json`.
* **Corrections mineures du dépôt** : ajout de `tsconfig.tsbuildinfo` au `.gitignore` et suppression éventuelle des fichiers d'outillage inutilisés.

---

## Avertissement et auteur

Les informations affichées par **PharmaGard** sont fournies à titre indicatif. Il est recommandé de confirmer la disponibilité d'une pharmacie par téléphone avant de se déplacer la nuit.

<div align="center">
  <br />
  <img src="https://img.shields.io/badge/D%C3%A9velopp%C3%A9_par-DarkMed04-b89670?style=flat-square&logo=github&logoColor=cfc7b8&labelColor=063b35" alt="Développé par DarkMed04" />
  <img src="https://img.shields.io/badge/La%C3%A2youne-Maroc-cfc7b8?style=flat-square&labelColor=063b35" alt="Laâyoune Maroc" />
</div>
