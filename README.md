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
|   `-- schema.sql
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

## Configuration

Creer un fichier `.env` a la racine du projet (a partir de `.env.example`) :

```env
PORT=3000
DB_NAME=football_db
DB_USER=postgres
DB_PASSWORD=your_password
DB_HOST=localhost
DB_PORT=5432
```

## Installation et lancement en local

### 1. Initialiser la base de donnees

```bash
psql -U postgres -d football_db -f database/schema.sql
```

### 2. Installer les dependances et lancer l'API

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
- [ ] Jeu de donnees minimal (`database/seed.sql`)
- [ ] Tests automatises & documentation Swagger
- [ ] `Dockerfile`, `docker-compose.yml` (API + PostgreSQL + volume) et publication sur Docker Hub
