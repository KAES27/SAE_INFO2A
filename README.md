# Football Data API (SAE INFO2A)

API RESTful Node.js / Express connectee a PostgreSQL pour consulter les donnees des 5 grands championnats europeens (`PL`, `PD`, `FL1`, `SA`, `BL1`) et permettre aux utilisateurs de publier, modifier et supprimer des commentaires sur les matchs.

## Contexte et objectifs

Ce projet est realise dans le cadre de la SAE *« Du code au deploiement »*.
En groupe de trois :
Kadra Samy
Fissel Ali Laraki
       Adrien 
Il expose une API REST permettant :
- de consulter les competitions, equipes (avec coach et effectif), matchs, classements et meilleurs buteurs ;
- de gerer des utilisateurs et des commentaires sur les matchs (operations `POST`, `PUT`/`PATCH`, `DELETE`).

## Architecture du projet

```text
SAE_INFO2A/
|-- database/
|   |-- schema.sql
|   `-- seed.sql
|-- src/
|   |-- controllers/
|   |   |-- competitionsController.js
|   |   |-- matchesController.js
|   |   |-- standingsController.js
|   |   |-- teamsController.js
|   |   `-- topscorersController.js
|   |-- db/
|   |   |-- db.js
|   |   `-- sequelize.js
|   |-- routes/
|   |   |-- competitionsRoutes.js
|   |   |-- matchesRoutes.js
|   |   |-- standingsRoutes.js
|   |   |-- teamsRoutes.js
|   |   `-- topscorersRoutes.js
|   |-- app.js
|   `-- server.js
|-- .env.example
|-- .gitignore
|-- package.json
`-- README.md
```

## Stack technique

- **Runtime** : Node.js 18+
- **Framework** : Express 5
- **Base de donnees** : PostgreSQL
- **ORM** : Sequelize *(connexion configuree, migration des modeles en cours)*
- **Conteneurisation** : Docker & Docker Compose *(en cours de mise en place)*

## Modele de donnees (`database/schema.sql`)

### Donnees football (lecture)
- `competitions` : competitions (`PL`, `PD`, `FL1`, `SA`, `BL1`)
- `teams` : equipes liees a une competition (`1:N`)
- `coaches` : entraineurs lies a une equipe (`1:1` via `team_id UNIQUE`)
- `squads` : joueurs lies a une equipe (`1:N`)
- `matches` : matchs entre deux equipes d'une competition (`1:N`)
- `standings` : classement des equipes par competition (`N:M` entre `competitions` et `teams`)
- `scorers` : meilleurs buteurs par competition

### Utilisateurs & commentaires (CRUD)
- `users` : comptes utilisateurs (`user_id`, `username`, `email`, `password_hash`, `role`, `created_at`)
- `comments` : commentaires associes a un utilisateur (`1:N`) et a un match (`1:N`), permettant une relation `N:M` entre `users` et `matches`

## Prerequis

- Node.js 18+
- PostgreSQL

## Configuration de la base de donnees

### 1. Creer la base PostgreSQL

En terminal (ou via pgAdmin / `psql`) :

```bash
createdb -U postgres football_db
```

Ou dans `psql` :

```sql
CREATE DATABASE football_db;
```

### 2. Configurer les variables d'environnement

Copier `.env.example` vers `.env` a la racine du projet et renseigner vos identifiants PostgreSQL :

```env
PORT=3000
DB_NAME=football_db
DB_USER=postgres
DB_PASSWORD=your_password
DB_HOST=localhost
DB_PORT=5432
```

### 3. Creer les tables et importer les donnees

```bash
psql -U postgres -d football_db -f database/schema.sql
psql -U postgres -d football_db -f database/seed.sql
```

### 4. Origine de `database/seed.sql`

Pour rendre l'API autonome sans dependre d'une API externe ni d'un script d'ingestion en production, le jeu de donnees initial a ete fige dans `database/seed.sql` :
- les donnees football (`competitions`, `teams`, `coaches`, `squads`, `matches`, `standings`, `scorers`) ont ete exportees depuis la base PostgreSQL source avec **`pg_dump`** (dans l'ordre des cles etrangeres, avec `ON CONFLICT DO NOTHING` pour rester re-executable sans erreur) ;
- un jeu de test pour `users` (3 utilisateurs) et `comments` (4 commentaires sur des matchs existants) ainsi que la re-synchronisation des sequences (`setval`) ont ete ajoutes a la fin du fichier.

Commande utilisee pour exporter une table avec `pg_dump` :

```bash
pg_dump -U postgres -d football_db --data-only --inserts --rows-per-insert=200 --on-conflict-do-nothing --no-owner --no-privileges -t competitions -t teams -t coaches -t squads -t matches -t standings -t scorers > database/seed.sql
```

## Lancement de l'API en local

```bash
npm install
npm run dev
```

L'API est disponible sur `http://localhost:3000`.

## Endpoints de l'API REST

### Competitions
- `GET /competitions` : liste des competitions
- `GET /competitions/:code` : detail d'une competition (ex. `FL1`, `PL`)

### Equipes
- `GET /competitions/:code/teams` : equipes d'une competition
- `GET /teams/:id` : informations d'une equipe
- `GET /teams/:id/details` : detail complet d'une equipe (infos, coach, effectif)

### Matchs
- `GET /competitions/:code/matches` : matchs d'une competition (filtre optionnel `?status=...`)
- `GET /matches/:id` : detail d'un match
- `GET /teams/:id/matches` : matchs d'une equipe (filtre optionnel `?status=...`)

### Classements & Buteurs
- `GET /competitions/:code/standings` : classement d'une competition
- `GET /competitions/:code/top_scorers` : meilleurs buteurs d'une competition

### Utilisateurs & Commentaires *(a venir)*
- `POST /users` / `GET /users/:id` / `PUT /users/:id` / `DELETE /users/:id`
- `GET /matches/:id/comments` / `POST /matches/:id/comments`
- `PUT /comments/:id` / `DELETE /comments/:id`

## Prochaines etapes (SAE)

- [ ] Migration vers Sequelize (ORM)
- [ ] Implementation des routes CRUD `users` et `comments` (`POST`, `PUT`, `DELETE`)
- [x] Jeu de donnees minimal (`database/seed.sql`)
- [ ] Tests automatises & documentation Swagger
- [ ] `Dockerfile`, `docker-compose.yml` (API + PostgreSQL + volume) et publication sur Docker Hub
