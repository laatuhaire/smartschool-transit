# Docker images and CI/CD

## Architecture discovered

SmartSchool Transit has two independently built application images:

| Component | Technology | Build context | Container port |
|---|---|---|---:|
| Backend API | Node.js 24, Express 5, Sequelize, Mongoose | `./backend` | `PORT` (10000 in the image; local Compose overrides to 5000) |
| Frontend | React 19, Vite 8, Nginx | `./frontend` | `PORT` (10000 in the image; local Compose overrides to 80) |

The backend uses PostgreSQL 17 and MongoDB 8. Production uses a managed PostgreSQL connection and MongoDB Atlas; the production Compose file does not start database containers. The frontend Nginx configuration proxies `/api/v1/` to `API_UPSTREAM`. The backend listens on `0.0.0.0` and reads its port from `PORT`.

The existing Dockerfiles are retained. Each image has a build context-specific `.dockerignore`; both exclude environment files and local dependencies. The local `docker-compose.yml` remains the development configuration and continues to build from source.

## Published images

The workflow derives the image namespace from GitHub's repository context and normalizes image names to lowercase:

- `ghcr.io/laatuhaire/smartschool-transit-backend`
- `ghcr.io/laatuhaire/smartschool-transit-frontend`

For each successful push to `main`, both images receive:
- `sha-<full-commit-sha>` — immutable source traceability tag.
- `latest` — convenience tag for the most recent successful main-branch image build.

For a pushed Git tag such as `v1.2.3`, both images receive `1.2.3`, `1.2`, `1`, and the source `sha-<full-commit-sha>` tag. A release tag does not update `latest`; only the default branch does.

## GitHub Actions behaviour

Workflow: `.github/workflows/publish-images.yml`.

1. A pull request targeting `main` runs backend tests, frontend tests, ESLint, the Vite production build, and independent Docker builds. The build action has `push: false` for pull requests, so no production package or `latest` tag is published.
2. A successful push to `main` runs the same checks and then publishes both images to GHCR.
3. A pushed `v*` tag runs the same checks and publishes both images with semantic-version tags.
4. Docker Buildx uses separate GitHub Actions cache scopes for backend and frontend.
5. The publishing job alone receives `packages: write`; it authenticates with the automatically provided `GITHUB_TOKEN`. No PAT is required by the workflow.

The workflow uses maintained major-version references for the official GitHub and Docker actions (`checkout@v4`, `setup-node@v4`, `setup-buildx-action@v3`, `login-action@v3`, `metadata-action@v5`, and `build-push-action@v6`). These are version tags rather than immutable commit-SHA pins; pinning to reviewed SHAs is a future supply-chain hardening step.

## Pulling images

After a successful main-branch run, replace the example SHA below with the full commit SHA shown in the workflow run:

```powershell
docker pull ghcr.io/laatuhaire/smartschool-transit-backend:sha-<full-commit-sha>
docker pull ghcr.io/laatuhaire/smartschool-transit-frontend:sha-<full-commit-sha>
```

For public packages, no login is needed. For private packages, authenticate locally with a GitHub token that has `read:packages`:

```powershell
$env:GHCR_TOKEN | docker login ghcr.io -u YOUR_GITHUB_USERNAME --password-stdin
```

Do not put the token in shell history, source files, Compose files, or documentation. The workflow itself uses `GITHUB_TOKEN`, not this local token.

## Production Docker Compose

The repository already contains `docker-compose.production.yml`. It pulls the two published images and expects externally managed PostgreSQL and MongoDB Atlas. It does not use local source build contexts and does not expose database ports.

Create a private deployment `.env` beside the Compose file (do not commit it) with:

```dotenv
BACKEND_IMAGE=ghcr.io/laatuhaire/smartschool-transit-backend:sha-<full-commit-sha>
FRONTEND_IMAGE=ghcr.io/laatuhaire/smartschool-transit-frontend:sha-<full-commit-sha>
API_UPSTREAM=http://backend:5000
POSTGRES_HOST=<managed-postgres-host>
POSTGRES_PORT=5432
POSTGRES_DB=<database-name>
POSTGRES_USER=<database-user>
POSTGRES_PASSWORD=<database-password>
MONGODB_ATLAS_URI=<mongodb-atlas-connection-string>
JWT_SECRET=<strong-secret-at-least-32-characters>
JWT_EXPIRES_IN=60m
CORS_ORIGINS=https://<your-frontend-host>
```

Use the actual production JWT expiry policy approved for the deployment. Do not copy development credentials. The backend service uses port 5000 in this Compose configuration; the frontend is published on host port 8080 and proxies API calls internally to `http://backend:5000`.

Start and inspect:

```powershell
docker compose --env-file .env -f docker-compose.production.yml pull
docker compose --env-file .env -f docker-compose.production.yml up -d
docker compose --env-file .env -f docker-compose.production.yml ps
```

To use private GHCR packages, authenticate the deployment host first with a GitHub token that has `read:packages`, or configure the host's supported registry credentials. Prefer public packages for a public student MVP if that is acceptable; confirm package visibility in GitHub Packages rather than assuming the workflow makes packages public.

## Render deployment

The repository includes `render.yaml` with separate image-backed web services for the API and frontend. Render does not automatically deploy a GHCR image merely because the image was published. The blueprint currently contains an older immutable image tag; after this workflow publishes a new commit, update both `image.url` entries to the corresponding exact `sha-<full-commit-sha>` tags, then apply/redeploy the blueprint. Do not point production at an unverified build or assume `latest` is immutable.

For the existing Render service layout, configure:
- Backend: `PORT=10000`, `NODE_ENV=production`, `DATABASE_URL` (Render managed PostgreSQL connection string), `MONGODB_ATLAS_URI`, `JWT_SECRET` (at least 32 characters), `JWT_EXPIRES_IN`, and `CORS_ORIGINS` set to the exact HTTPS frontend origin.
- Frontend: `PORT=10000` and `API_UPSTREAM` set to the backend's HTTPS service URL.
- Registry access: make both GHCR packages public, or configure the Render registry credential referenced by the blueprint (`ghcr`) with access to both packages.

The backend Dockerfile runs Sequelize migrations before starting the API. Keep database credentials in Render's environment settings, not in image build arguments or source. Verify each service's health endpoint (`/api/v1/health` and `/healthz`) and test a database-backed request after deployment. No Render deployment or production database test is claimed by this workflow.

## Repository settings and security

- The repository must permit GitHub Actions to create packages. The publishing job requests only `contents: read` and `packages: write`.
- If repository Actions settings restrict the `GITHUB_TOKEN`, allow the workflow to write packages.
- Never commit `.env`, production credentials, registry tokens, or private keys.
- The backend and frontend Docker build contexts use their own `.dockerignore` files to exclude `.env` and `.env.*` (while allowing an example file), local dependencies, and generated output.
- Do not put secrets in Vite `VITE_*` variables: values embedded in frontend assets are public.
- Use the full SHA image tags for deployments and rollbacks. Treat `latest` as a convenience pointer only.
- Do not publish release tags until the corresponding source revision has passed the workflow checks.

## Validation status

The workflow and documentation are reviewed against the current repository Dockerfiles, package scripts, Compose files, environment configuration, and Render blueprint. GitHub Actions will perform the authoritative YAML parsing, test execution, and remote Docker builds when the pull request is pushed. A successful workflow run and actual GHCR package tags must be checked before claiming publication. No Render deployment is performed by this change.
