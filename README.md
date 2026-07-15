# Gestion Commerciale — Frontend (Angular 20)

Interface web du mini-projet de gestion commerciale (test technique FMC Digital) : tableau de bord, CRUD **clients / produits / commandes** avec lignes dynamiques et totaux en temps réel, cycle de vie des commandes (validation avec impact stock), authentification **JWT** et **assistant IA** conversationnel (bonus).

| | |
|---|---|
| 🌍 **Démo en ligne** | https://fmc-digital-test-technique.dhafersouid.com (`admin` / `admin1234`) |
| ⚙️ **Backend (.NET 8)** | https://github.com/Dhafer99/fmc-backend-NET8-test-technique |

---

## Stack

- **Angular 20** (composants standalone, signals, control flow `@if/@for`, guards & interceptors fonctionnels)
- **Angular Material** (thème personnalisé, Manrope)
- Reactive Forms avec validators alignés sur les règles du backend · intercepteurs HTTP (JWT + erreurs ProblemDetails → snackbar)

## Pages

| Route | Contenu |
|---|---|
| `/login` | Connexion (carte « compte de démonstration » cliquable) |
| `/dashboard` | KPI : CA validé, commandes, stock, panier moyen, pipeline des statuts, dernières commandes, alertes stock |
| `/clients` | Liste + recherche, création/édition, détail, suppression (bloquée si le client a des commandes) |
| `/products` | Liste + recherche, création/édition, détail, suppression (bloquée si le produit est commandé) |
| `/orders` | Liste filtrable (client, statut), **formulaire à lignes dynamiques** (totaux HT/TVA/TTC live), détail, valider/annuler |
| Assistant IA | Bouton dans la barre supérieure — décrire une commande en français ou poser une question sur les données |

## Prérequis

- [Node.js 22+](https://nodejs.org/) (npm inclus)
- Le **backend lancé sur http://localhost:5000** — suivez le README du [repo backend](https://github.com/Dhafer99/fmc-backend-NET8-test-technique) (une commande avec Docker).

## Lancement (développement)

```bash
git clone https://github.com/Dhafer99/fmc-frontend-Angular-test-technique.git
cd fmc-frontend-Angular-test-technique
npm ci
npm start          # → http://localhost:4200
```

Connexion : `admin` / `admin1234` (données de démonstration créées automatiquement par le backend).

> En mode dev (`ng serve`), l'application appelle l'API sur `http://localhost:5000/api` (voir `src/environments/environment.development.ts`).

## Build de production & Docker

```bash
npm run build      # → dist/frontend/browser
```

En production, l'application appelle l'API en **chemin relatif `/api`** (voir `src/environments/environment.ts`) : elle est prévue pour être servie derrière un reverse proxy qui route `/api` vers le backend. Le [`Dockerfile`](Dockerfile) fourni construit l'application et la sert via **nginx** ([`nginx.conf`](nginx.conf) : fallback SPA + proxy `/api → http://api:8080`, le nom de service du backend en Docker Compose — c'est exactement la configuration utilisée par la démo en ligne).

## Scénario de démonstration (celui du cahier des charges)

1. Se connecter → tableau de bord
2. Créer un client, créer des produits (prix + stock)
3. Créer une commande : sélectionner le client, ajouter plusieurs lignes produit — les totaux HT/TVA 19 %/TTC se calculent en direct
4. Valider la commande → le stock des produits est décrémenté
5. Consulter la liste et le détail des commandes (filtres client/statut)
6. Bonus : ouvrir l'**Assistant IA** et taper « commande pour Amine Ben Salem : 3 claviers mécaniques et 2 souris sans fil » → proposition → **Créer en brouillon** ; ou demander « quel est mon meilleur client ? »
