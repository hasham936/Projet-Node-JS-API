# StockMyProducts — API REST de gestion de stock

API REST securisee de gestion de stock developpee avec Node.js, Express, MongoDB, Mongoose, JWT et bcrypt.

---

## Installation

```bash
npm install
```

Creer un fichier `.env` a la racine (voir `.env.example`) :

```
PORT=3000
MONGO_URI=mongodb://localhost:27017/stockmyproducts
JWT_SECRET=votre_cle_secrete_ici
JWT_EXPIRES_IN=24h
```

## Lancement

```bash
npm run dev
```

Le serveur demarre sur `http://localhost:3000`.

---

## Architecture du projet

```
stockmyproducts/
  server.js                        # Point d'entree Express
  config/
    db.js                          # Connexion MongoDB
  models/
    User.js                        # Modele utilisateur
    Category.js                    # Modele categorie
    Product.js                     # Modele produit
    Movement.js                    # Modele mouvement de stock
  controllers/
    auth.controller.js             # Logique authentification
    category.controller.js         # Logique categories
    product.controller.js          # Logique produits
    stock.controller.js            # Logique mouvements de stock
  routes/
    auth.routes.js                 # Routes authentification
    category.routes.js             # Routes categories
    product.routes.js              # Routes produits
    stock.routes.js                # Routes stock
  middlewares/
    auth.js                        # Middleware JWT + roles
  .env.example
  .gitignore
  package.json
```

---

## Endpoints de l'API

### Authentification (`/api/auth`)

| Methode | Route               | Description              | Acces      |
|---------|---------------------|--------------------------|------------|
| POST    | `/api/auth/register` | Inscription             | Public     |
| POST    | `/api/auth/login`    | Connexion               | Public     |
| GET     | `/api/auth/me`       | Infos utilisateur courant| Connecte   |

### Categories (`/api/categories`)

| Methode | Route                   | Description            | Acces           |
|---------|-------------------------|------------------------|-----------------|
| GET     | `/api/categories`        | Liste des categories  | Public          |
| GET     | `/api/categories/:id`    | Detail d'une categorie| Public          |
| POST    | `/api/categories`        | Creer une categorie   | Admin, Manager  |
| PUT     | `/api/categories/:id`    | Modifier une categorie| Admin, Manager  |
| DELETE  | `/api/categories/:id`    | Supprimer une categorie| Admin          |

### Produits (`/api/products`)

| Methode | Route                  | Description                  | Acces           |
|---------|------------------------|------------------------------|-----------------|
| GET     | `/api/products`         | Liste des produits          | Public          |
| GET     | `/api/products/:id`     | Detail d'un produit         | Public          |
| POST    | `/api/products`         | Creer un produit            | Admin, Manager  |
| PUT     | `/api/products/:id`     | Modifier un produit         | Admin, Manager  |
| DELETE  | `/api/products/:id`     | Suppression logique         | Admin           |

### Stock (`/api/stock`)

| Methode | Route                  | Description                  | Acces           |
|---------|------------------------|------------------------------|-----------------|
| POST    | `/api/stock/entry`      | Entree de stock             | Admin, Manager  |
| POST    | `/api/stock/exit`       | Sortie de stock             | Admin, Manager  |
| GET     | `/api/stock/history`    | Historique des mouvements   | Connecte        |

---

## Securite implementee

- Hashage des mots de passe avec bcrypt (salt 10)
- Authentification par token JWT avec expiration (24h)
- Gestion des roles : admin, manager, user
- Protection des routes sensibles par middleware
- Headers HTTP securises avec helmet
- Rate limiting : 100 requetes / 15 min par IP
- Gestion centralisee des erreurs (validation, doublons, ID invalide)
- Interdiction de stock negatif

---

## Roles et permissions

| Action                    | User | Manager | Admin |
|---------------------------|------|---------|-------|
| Consulter produits/categories | Oui  | Oui     | Oui   |
| Creer/modifier produits   | Non  | Oui     | Oui   |
| Creer/modifier categories | Non  | Oui     | Oui   |
| Supprimer produits/categories | Non  | Non     | Oui   |
| Entree/sortie de stock    | Non  | Oui     | Oui   |
| Voir historique stock     | Oui  | Oui     | Oui   |

---

## Repartition du travail pour la soutenance (3 personnes)

| Module | Personne | Description |
|--------|----------|-------------|
| **Auth + Securite** | Hasham | Le **"qui"** : inscription, connexion, JWT, hashage mots de passe, verification des roles, connexion BDD |
| **Produits + Categories** | Lam | Le **"quoi"** : CRUD categories et produits, suppression logique, relations produit/categorie |
| **Stock + Serveur** | Illian | Le **"combien"** : entrees/sorties de stock, interdiction stock negatif, historique, configuration serveur Express |

---

### Personne 1 Hasham — Authentification et securite

**Fichiers responsables :**
- `models/User.js`
- `controllers/auth.controller.js`
- `routes/auth.routes.js`
- `middlewares/auth.js`
- `config/db.js`

**Ce qu'elle doit presenter en soutenance :**
- Le modele User : schema Mongoose, hashage bcrypt dans le hook `pre('save')`, methode `comparePassword`
- Le controller auth : inscription (validation, verification doublon, creation, generation token), connexion (verification email + mot de passe, generation token), route `/me`
- Le middleware `authenticate` : extraction du token Bearer, verification JWT, recuperation de l'utilisateur
- Le middleware `authorize` : verification du role de l'utilisateur selon les routes
- La connexion MongoDB dans `config/db.js`
- Les variables d'environnement : `JWT_SECRET`, `JWT_EXPIRES_IN`, `MONGO_URI`
- La securite globale : helmet (headers), rate limiting, pourquoi bcrypt et pas un hash simple, expiration des tokens

**Questions possibles :**
- Comment fonctionne bcrypt ? Qu'est-ce qu'un salt ?
- Que contient un token JWT ? Comment le verifier ?
- Pourquoi `pre('save')` et pas hasher dans le controller ?
- Que se passe-t-il si le token expire ?
- Comment empecher un user simple d'acceder aux routes admin ?

---

### Personne 2 Lam — Produits et categories (CRUD)

**Fichiers responsables :**
- `models/Product.js`
- `models/Category.js`
- `controllers/product.controller.js`
- `controllers/category.controller.js`
- `routes/product.routes.js`
- `routes/category.routes.js`

**Ce qu'elle doit presenter en soutenance :**
- Le modele Category : schema simple (name unique, description)
- Le modele Product : schema avec reference vers Category (`ObjectId` + `ref`), champ `deleted` pour la suppression logique, validation (`required`, `min`)
- Le CRUD categories : creation, lecture (liste + detail), modification avec `findByIdAndUpdate`, suppression avec `findByIdAndDelete`
- Le CRUD produits : creation avec lien vers une categorie, lecture avec `populate('category')` pour afficher le nom, modification (sans toucher au stock), suppression logique (`deleted: true` au lieu de supprimer de la base)
- Le filtrage `{ deleted: false }` dans toutes les requetes produit
- Les options Mongoose : `{ new: true, runValidators: true }`
- Les permissions sur les routes : qui peut creer, modifier, supprimer

**Questions possibles :**
- Quelle difference entre suppression logique et physique ?
- Comment fonctionne `populate` dans Mongoose ?
- Pourquoi `runValidators: true` dans les updates ?
- Que se passe-t-il si on cree un produit avec une categorie inexistante ?
- Pourquoi les routes GET sont publiques mais POST/PUT/DELETE sont protegees ?

---

### Personne 3 Illian — Gestion du stock et serveur

**Fichiers responsables :**
- `models/Movement.js`
- `controllers/stock.controller.js`
- `routes/stock.routes.js`
- `server.js`
- `package.json`

**Ce qu'elle doit presenter en soutenance :**
- Le modele Movement : schema avec references vers Product et User, type (`entry`/`exit`), quantite, raison, timestamps
- Le controller stock entry : recherche du produit, ajout de la quantite, creation du mouvement, reponse avec produit mis a jour
- Le controller stock exit : recherche du produit, verification que le stock est suffisant (interdiction de stock negatif), soustraction, creation du mouvement
- Le controller historique : filtrage optionnel par `productId` et `type` via `req.query`, populate pour afficher les noms
- Le fichier `server.js` : configuration Express, middleware (json, urlencoded), montage des routes, middleware 404, gestion centralisee des erreurs (ValidationError, CastError, code 11000)
- Le `package.json` : dependances utilisees et pourquoi chacune
- L'architecture globale du projet : pourquoi separer en routes/controllers/models/middlewares

**Questions possibles :**
- Que se passe-t-il si on essaie de sortir plus de stock qu'il n'y en a ?
- Pourquoi chaque mouvement est enregistre ? A quoi sert la tracabilite ?
- Comment fonctionne le middleware d'erreur a 4 parametres dans Express ?
- A quoi sert helmet ? Et le rate limiting ?
- Pourquoi utiliser `express.json()` ?
- Expliquer le flux complet d'une requete : client -> route -> middleware auth -> controller -> modele -> reponse

---

## Resume de la repartition

| Personne | Module                          | Fichiers principaux                                      |
|----------|---------------------------------|----------------------------------------------------------|
| 1        | Authentification et securite    | User.js, auth.controller, auth.routes, middlewares/auth  |
| 2        | Produits et categories (CRUD)   | Product.js, Category.js, leurs controllers et routes     |
| 3        | Stock, mouvements et serveur    | Movement.js, stock.controller, stock.routes, server.js   |

Chaque personne doit etre capable de :
1. Expliquer son code ligne par ligne
2. Faire une demo live de ses endpoints sur Postman
3. Repondre aux questions techniques sur sa partie
4. Comprendre comment sa partie s'integre avec les autres
