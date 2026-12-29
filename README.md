# SmartSchool Transit

A browser-based, role-based school transport management system designed for Ugandan schools. SmartSchool Transit helps school transport teams organise students, pickup points, vehicles, routes and daily trips, while giving drivers a responsive mobile-browser workflow for safe trip operations.

This is a student demonstration MVP built around real backend APIs and persisted records. It does not invent operational GPS positions, road routes, map tiles or external integrations.

## MVP capabilities

### Administrator workspace
- Manage school transport settings, vehicles, drivers, students, guardians and pickup points.
- Generate and review AM/PM transport plans, group nearby students and allocate vehicles within seat capacity.
- Create trips from approved routes and assign drivers.
- Review driver safety declarations and confirm them before an eligible trip starts.
- View latest GPS coordinates received from a driver's browser, including reading freshness.
- View and resolve incidents and access trip, incident and audit reports.

### Driver workspace
- Sign in and view only trips assigned to the authenticated driver.
- Submit a pre-trip safety declaration and wait for transport administrator confirmation.
- View actual route stops returned by the backend.
- Record AM pickup, PM drop-off and absence outcomes for assigned students.
- Report incidents and view their recorded state.
- Complete a trip only when assigned students are accounted for and reported incidents are resolved.
- Share browser geolocation during an active trip when the device grants permission.

### Supported roles
- **System Administrator** — first-run school setup and school administration.
- **Transport Administrator** — school transport settings, fleet, drivers, students, planning, trip assignment and oversight.
- **Driver** — assigned trips, safety declaration, student stop outcomes, incident reporting and trip completion.
- **Parent/Guardian** — responsive family workspace showing only students linked to the authenticated guardian profile and their active registered pickup points. Trip progress and notifications are not displayed unless the guardian API exposes them.

Role, school and assigned-trip restrictions are enforced by the backend; hiding a button in the browser is not an access-control boundary.

## Technology stack

| Layer | Technology |
|---|---|
| Backend | Node.js 24, Express 5 (ES modules) |
| Relational data | PostgreSQL 17, Sequelize 6 |
| Location and audit data | MongoDB 8 / Mongoose |
| API | REST and GraphQL |
| Frontend | React 19, Vite 8 |
| Security | JWT, bcrypt, Helmet, configured CORS and rate limiting |
| Containers | Docker, Docker Compose, Nginx |
| CI and images | GitHub Actions, GitHub Container Registry (GHCR) |
| Intended hosting | Render web services with managed PostgreSQL and MongoDB Atlas |

## Architecture

```text
backend/
  src/
    config/             Database and environment configuration
  db/                 Sequelize models, migrations and seeders
  middleware/         Authentication and authorisation
  routes/             REST route registration by feature
  services/           Planning calculations and shared trip operations
  validators/         Request validation
  models/             MongoDB GPS and audit models
frontend/
  src/App.jsx         Session handling and role-based workspace selection
  src/AdminWorkspace.jsx
                      Administrator page composition and navigation
  src/features/admin/
    pages/            Dashboard, settings, fleet, students, planning and tracking
    useAdminData.js   Admin data loading and planning actions
    useAdminForms.js  Admin form and record actions
  src/features/driver/
    DriverWorkspace.jsx
                      Driver trip workflow
    TripDetails.jsx   Trip detail, safety, handover and incident UI
  src/services/api.js Shared API client
  Dockerfile          Frontend build and Nginx runtime
backend/Dockerfile    Backend image
docker-compose.yml    Local full-stack services
docker-compose.production.yml
                      Production image/external-database reference
docs/
  api/                API contracts and role setup
  resources/          Project definition, UML, wireframes and sprint records
  testing/            Sprint verification and CI evidence
.github/workflows/    CI and GHCR image workflows
```

PostgreSQL stores relational school, user, student, vehicle, plan and trip records. MongoDB stores location points and audit entries. Local development uses MongoDB Docker; production selects MongoDB Atlas through explicit environment configuration.

## Repository layout

```text
backend/
  src/
    config/             Database and environment configuration
  db/                 Sequelize models, migrations and seeders
  middleware/         Authentication and authorisation
  routes/             REST API route handlers
  models/             MongoDB GPS and audit models
frontend/
  src/App.jsx         Driver browser workflow
  src/AdminWorkspace.jsx
                      Administrator workspace
  src/services/api.js Shared API client
  Dockerfile          Frontend build and Nginx runtime
backend/Dockerfile    Backend image
docker-compose.yml    Local full-stack services
docker-compose.production.yml
                      Production image/external-database reference
docs/
  api/                API contracts and role setup
  testing/            Sprint verification and CI evidence
.github/workflows/    CI and GHCR image workflows
```

## Requirements

- Git.
- Docker Desktop with Docker Compose.
- A GitHub account for source, CI and GHCR.
- Render and MongoDB Atlas accounts only when configuring hosted services.

## Local full-stack quick start (Docker)

### 1. Clone and configure

```powershell
git clone https://github.com/laatuhaire/smartschool-transit.git
cd smartschool-transit
Copy-Item .env.example .env
```

Edit `.env` and replace the example PostgreSQL password and JWT secret with private development values. The JWT secret must contain at least 32 characters. Keep `.env` private; never commit it.

The local Compose stack reads:
- `POSTGRES_DB`, `POSTGRES_USER`, `POSTGRES_PASSWORD`
- `JWT_SECRET` and optional `JWT_EXPIRES_IN`
- `CORS_ORIGINS` (the default local frontend origin is `http://localhost:5173`)

### 2. Build and start the application

From the repository root:

```powershell
docker compose up --build -d
```

Compose starts:
- PostgreSQL on host port `5434`.
- MongoDB on host port `27018`.
- Backend API on host port `5000`.
- Nginx-served React frontend on host port `5173`.

The backend container waits for the database health checks and applies pending Sequelize migrations before starting the API. Migrations already recorded by Sequelize are not re-applied.

### 3. Open the application

- Frontend: [http://localhost:5173](http://localhost:5173)
- Backend health: [http://localhost:5000/api/v1/health](http://localhost:5000/api/v1/health)

Check service state:

```powershell
docker compose ps
```

To stop the services without deleting their persistent database volumes:

```powershell
docker compose stop
```

Do not use `docker compose down -v`, volume-pruning or database-reset commands against data you need to preserve.

## Alternative: run the applications outside Docker

Use this when you want the databases in Docker but the Node.js applications running directly on the development machine.

1. Configure `.env` with PostgreSQL at `localhost:5434`, MongoDB at `localhost:27018`, and a JWT secret of at least 32 characters.
2. Start only the databases with `docker compose up -d postgres mongodb`.
3. Enter `backend/` and install dependencies with `npm ci`.
4. From `backend/`, apply pending migrations with `npx sequelize-cli db:migrate`.
5. From `backend/`, start the backend with `npm start`.
6. In a second terminal, enter `frontend/`, run `npm ci` and `npm run dev`.

Vite proxies `/api/v1` requests to the local backend. The frontend can use `VITE_API_BASE_URL` when a different API origin is required.

## First administrator setup

There are no committed demo credentials or universal default passwords.

1. Check `GET /api/v1/setup/status`.
2. If first-run setup is required, submit the school's details and first System Administrator details to `POST /api/v1/setup/initial`.
3. Sign in through `POST /api/v1/auth/login`.
4. The System Administrator can provision Transport Administrator, Driver and Parent/Guardian accounts through the protected setup API.

See [Account setup and roles](docs/api/account-setup-and-roles.md).

## API documentation

- [Account setup and role access](docs/api/account-setup-and-roles.md)
- [Trip lifecycle, safety, incidents and driver workflow](docs/api/trip-lifecycle.md)
- GraphQL endpoint: `/api/v1/graphql`
- Health endpoint: `/api/v1/health`

## Tests and continuous integration

GitHub Actions is the automated verification gate:

- **Backend CI** installs locked dependencies with `npm ci` and runs the backend test suite.
- **Frontend CI** installs `frontend/package-lock.json`, runs ESLint and creates the production Vite build.
- **GHCR image workflow** verifies backend/frontend, builds both Docker images on pull requests without publishing, and publishes commit-SHA-tagged images from `main` after checks pass.

Do not treat mocked model tests as proof of a live production database integration. See:
- [Sprint 5 verification and CI evidence](docs/testing/sprint-5-verification-and-ci-evidence.md)
- [Sprint 6 administrator workflow evidence](docs/testing/sprint-6-admin-workflow-verification.md)
- [Sprint 6 driver workflow evidence](docs/testing/sprint-6-driver-workflow-verification.md)
- [Sprint 6 full-stack integration evidence](docs/testing/sprint-6-full-stack-integration-evidence.md)

## GHCR and production deployment

The intended hosted architecture uses two independently versioned images:

- Backend: `ghcr.io/laatuhaire/smartschool-transit-backend:sha-<full-commit-sha>`
- Frontend: `ghcr.io/laatuhaire/smartschool-transit-frontend:sha-<full-commit-sha>`

The workflow also updates a `latest` convenience tag. Deploy the immutable `sha-<full-commit-sha>` tag, not `latest` alone.

The production Compose reference is `docker-compose.production.yml`. It expects externally managed PostgreSQL and MongoDB Atlas; it does not create production database containers. Set the required values through protected deployment environment settings, including:
- `BACKEND_IMAGE`, `FRONTEND_IMAGE`, `API_UPSTREAM`
- `POSTGRES_HOST`, `POSTGRES_PORT`, `POSTGRES_DB`, `POSTGRES_USER`, `POSTGRES_PASSWORD`
- `MONGODB_ATLAS_URI`, `JWT_SECRET`, `JWT_EXPIRES_IN`
- `CORS_ORIGINS` containing the exact HTTPS frontend origin(s)

Render deployment and production database smoke tests are not complete until actual service URLs, image SHAs, health responses and database read/write checks are recorded in Sprint 6 issues #87â€“#89.

### Free-tier limitations

Render's free web services spin down after 15 minutes without inbound traffic and can take about a minute to wake. Render's free PostgreSQL databases expire 30 days after creation; they are suitable for a short prototype/demo, not durable production data. Review the current [Render free-instance limitations](https://render.com/docs/free) before creating hosted resources. Do not enter a paid plan or upgrade for this student MVP without approval.

## Known limitations

- Planning distances and travel-time estimates use Haversine straight-line calculations; they are not road-network routes or navigation ETAs.
- No map provider, address search or road-routing service is configured.
- GPS locations come from browser geolocation while the driver uses the web application and grants permission. This is not native background tracking.
- GPS tests verify API behaviour, not physical device accuracy or every handset's permission behaviour.
- Safety checks record a driver declaration and transport administrator confirmation. They do not electronically inspect a vehicle, measure sobriety or independently validate physical licence documents.
- Backend tests use isolated model mocks for many route-level cases; they are not a substitute for a live PostgreSQL/MongoDB production integration.
- No browser E2E suite or production deployment smoke test is claimed unless a corresponding evidence report is added.

## Development workflow

- Create a dedicated feature branch for each implementation issue.
- Open a pull request linked to the issue.
- Keep unrelated backend, frontend and deployment work separate.
- Require the relevant GitHub Actions checks to pass before merging.
- Record actual limitations and external blockers instead of marking unsupported functionality as complete.


## Container images (GHCR)

The backend and frontend are built as separate images by `.github/workflows/publish-images.yml`. Pull requests run backend tests, frontend lint/build and both Docker image builds without publishing. A successful push to `main` (or a manual run on `main`) publishes both images to GitHub Container Registry using the source commit SHA as the immutable traceability tag, plus a convenience `latest` tag.

- Backend: `ghcr.io/laatuhaire/smartschool-transit-backend:sha-<commit-sha>`
- Frontend: `ghcr.io/laatuhaire/smartschool-transit-frontend:sha-<commit-sha>`

Replace `<commit-sha>` with the full Git commit SHA shown in the successful workflow run. The workflow uses the repository-scoped `GITHUB_TOKEN` with package-write permission; no separate registry password is committed. For Render image deployment, make both packages public in GitHub Packages or configure supported private-registry credentials in Render. Do not assume package visibility is automatically made public by the build workflow.
