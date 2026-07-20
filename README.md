# Gestion Commerciale — Frontend (Angular 20)

Interface web du test technique FMC Digital : clients, produits, commandes, taxes.

## Prérequis

- Node.js 20 ou plus
- L'API démarrée sur <http://localhost:5000>

## Lancer

```bash
npm install
npm start
```

Application disponible sur <http://localhost:4200>.

Connexion :

```
utilisateur : admin
mot de passe : admin1234
```

## Autres commandes

```bash
npm run build   # build de production dans dist/
npm test        # tests unitaires
```

## URL de l'API

Définie dans les fichiers d'environnement :

| Fichier | `apiUrl` |
|---|---|
| `src/environments/environment.development.ts` | `http://localhost:5000/api` |
| `src/environments/environment.ts` | `/api` |
