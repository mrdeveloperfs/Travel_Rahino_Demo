# Rahino / Travela — Private Production Package

This package preserves the supplied HTML/CSS/JavaScript frontend and the Node.js/Express/Sequelize backend. PostgreSQL remains the application database. Docker Compose standardizes the runtime environment across compatible Linux servers.

## Included
- Original frontend pages, styles and scripts
- Original backend routes, controllers, models and services
- PostgreSQL initialization SQL
- Uploaded project media
- Dockerfile, Compose stack and Nginx reverse proxy
- GitHub Actions validation workflow
- Backup helper

## Important source notes
- The supplied project archive contained a `.env` file. It is intentionally excluded. Never commit real credentials.
- `node_modules` and platform-specific `node` / `npm` binaries are excluded; dependencies are installed from `package-lock.json`.
- Frontend API references to `http://localhost:5000` were changed to same-origin `/api` paths. Nginx proxies `/api` and `/uploads` to the backend container.
- One syntax-damaged, currently unreferenced `frontend/pages/admin.js` file was repaired so it parses.
- The project still needs a full functional test against a real PostgreSQL instance before production traffic. CI checks syntax and Docker image build; it does not certify every application workflow.
- Existing Sequelize `sync({ alter: true })` behavior is retained from the source. Back up the database before deploying updates; schema migration discipline should be added before high-volume production use.
- The provided SQL seeds a default administrator. Change its password immediately after first login and do not expose the credentials in public repositories.

## First deployment
1. Install Docker Engine and the Docker Compose plugin on the server.
2. Copy `.env.example` to `.env`.
3. Set strong unique values for `DB_PASSWORD` and `JWT_SECRET`; set `APP_URL` to the public site URL.
4. Review `database/init.sql`, especially the initial administrator account.
5. Run `docker compose up -d --build`.
6. Open `http://SERVER-IP:8080` (or the domain routed to this server).
7. Check `http://SERVER-IP:8080/api/health`.
8. Configure HTTPS at the server edge (for example, Nginx + Certbot or a trusted reverse proxy) before public production use.

## Updating
Back up the database and uploads, pull the new source, then run:
`docker compose up -d --build`

## Backup
Run `./scripts/backup.sh`. Store generated backups outside this server as well.

## Local development without Docker
- Install the Node.js version used by CI (20.x) and PostgreSQL.
- Install dependencies in `backend` with `npm ci`.
- Configure `backend/.env` (or the root `.env` copied to backend as expected by dotenv).
- Run `npm start` inside `backend`.
- Serve `frontend` through a local web server and proxy `/api` and `/uploads` to port 5000.
