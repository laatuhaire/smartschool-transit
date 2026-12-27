# SmartSchool Transit

A browser-based, role-based school transport management system designed for Ugandan schools. SmartSchool Transit helps school transport teams organise students, pickup points, vehicles, routes and daily trips, while giving drivers a responsive mobile-browser workflow for safe trip operations.

The project is being delivered as a student MVP. It uses real backend APIs and persisted records; it does not invent operational GPS positions, road routes, map tiles or external integrations.

## MVP capabilities

### Administrator workspace
- Manage school transport settings, including ride-time limits, planning buffer, dwell time and arrival windows.
- Manage vehicles, drivers, students, guardians and pickup points.
- Generate and review AM/PM transport plans.
- Group students and allocate vehicles within configured seat capacity.
- Create trips from approved routes and assign drivers.
- Review driver safety declarations and confirm them before a trip can start.
- View the latest GPS coordinates received from a driver's browser, including reading freshness.
- View and resolve incidents, and access trip, incident and audit reports.

### Driver workspace
- Sign in and view only trips assigned to the authenticated driver.
- Submit a pre-trip safety declaration.
- Wait for transport administrator confirmation before starting an eligible trip.
- View the route stops returned by the backend.
- Record AM pickup, PM drop-off and absence outcomes for assigned students.
- Report incidents and see their recorded state.
- Complete a trip only when assigned students are accounted for and reported incidents are resolved.
- Share browser geolocation during an active trip when the device grants permission.

### Supported roles
- **System Administrator** — first-run school setup and school administration.
- **Transport Administrator** — school transport settings, fleet, drivers, students, planning, trip assignment and oversight.
- **Driver** — assigned trips, safety declaration, student stop outcomes, incident reporting and trip completion.
- **Parent/Guardian** — API authentication and access to students linked to the authenticated guardian record. A dedicated Parent/Guardian browser workspace is not part of the current administrator/driver MVP.

Role, school and assigned-trip restrictions are enforced by the backend; hiding a button in the browser is not treated as an access-control boundary.

## Technology stack

| Layer | Technology |
|---|---|
| Backend | Node.js 24, Express 5 (ES modules) |
| Relational data | PostgreSQL 17, Sequelize 6 |
| Location and audit data | MongoDB 8 / Mongoose |
| API | REST and GraphQL |
| Frontend | React 19, Vite 8, JavaScript |
| Security | JWT authentication, bcrypt password hashing, Helmet, CORS and rate limiting |
| Automation | GitHub Actions |
| Local data services | Docker Compose |

## Architecture

```text
Administrator / Driver browser
            |
            v
     React + Vite frontend
            |
            v
       Express API
        /       \
       v         v
 PostgreSQL   MongoDB
 users,       GPS location
 students,    points and
 fleet,       audit entries
 plans, trips
```

PostgreSQL stores relational school, user, student, vehicle, plan and trip records. MongoDB stores location points and audit entries. The production configuration selects MongoDB Atlas through an environment variable; local development uses the Docker MongoDB service.

## Repository layout

```text
src/
  config/             Database and environment configuration
  db/                 Sequelize models, migrations and seeders
  middleware/         Authentication and authorisation
  routes/             REST API route handlers
  models/             MongoDB models for GPS and audit records
frontend/
  src/App.jsx         Driver browser workflow and application entry
  src/AdminWorkspace.jsx
                      Administrator browser workspace
  src/services/api.js Shared API client
docs/
  api/                API contracts and role setup documentation
  testing/            Verification and CI evidence
.github/workflows/    Backend and frontend CI
```

## Requirements

- Node.js 24 and npm 11 or compatible versions.
- Docker Desktop with Docker Compose for local PostgreSQL and MongoDB.
- Git.
- A PostgreSQL client is optional; the application uses Sequelize.

## Local development quick start

### 1. Clone and configure the environment

```powershell
git clone https://github.com/laatuhaire/smartschool-transit.git
cd smartschool-transit
Copy-Item .env.example .env
```

Edit `.env` and replace every placeholder with private development values. Do not commit `.env`.

The example file uses:
- PostgreSQL at `localhost:5434`.
- Local MongoDB at `localhost:27018`.
- API port `5000`.
- A JWT secret of at least 32 characters.

### 2. Start the local databases

The currently committed `docker-compose.yml` starts PostgreSQL and MongoDB with named persistent volumes and health checks:

```powershell
docker compose up -d
```

Check container status with:

```powershell
docker compose ps
```

Do not use volume-pruning or `down -v` commands against a development database containing data.

### 3. Install dependencies and apply database migrations

From the repository root:

```powershell
npm ci
npx sequelize-cli db:migrate
```

The migration CLI reads `.sequelizerc` and `src/db/config.cjs`.

### 4. Start the backend API

```powershell
npm start
```

The API listens on port `5000` by default. Health check:

`http://localhost:5000/api/v1/health`

### 5. Start the frontend

In a second terminal:

```powershell
cd frontend
npm ci
npm run dev
```

Vite prints the local browser address. The frontend API client defaults to:

`http://localhost:5000/api/v1`

To use a different backend, create `frontend/.env` with:

```text
VITE_API_BASE_URL=http://localhost:5000/api/v1
```

Do not commit frontend environment files.

## First administrator setup

There are no committed demo credentials or universal default passwords.

1. Check `GET /api/v1/setup/status`.
2. If first-run setup is required, submit the school's actual details and first System Administrator details to `POST /api/v1/setup/initial`.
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

- **Backend CI** installs the locked dependencies with `npm ci` and runs `npm test`.
- **Frontend CI** installs `frontend/package-lock.json`, runs ESLint and builds the production frontend.

Do not treat mocked model tests as proof of a live production database integration. The current verification report records focused planning, trip, GPS and reporting cases and explains what CI does not exercise:

[Sprint 5 verification and CI evidence](docs/testing/sprint-5-verification-and-ci-evidence.md)

## Deployment status

The intended deployment architecture is:

1. Separate backend and frontend Docker images.
2. GitHub Actions builds and publishes commit-SHA-tagged images to GHCR.
3. Render deploys the published images as separate services.
4. Production PostgreSQL and MongoDB Atlas are configured through protected environment variables.

The committed `docker-compose.yml` currently provides the local PostgreSQL and MongoDB services. Separate application Dockerfiles, GHCR publishing and Render production verification must be treated as complete only when their issue-specific changes and deployment evidence are merged. Track the deployment work in [Sprint 6 parent issue #66](https://github.com/laatuhaire/smartschool-transit/issues/66), including issues #84 and #87–#89.

## Known limitations

- Planning distances and travel-time estimates use Haversine straight-line calculations; they are not road-network routes or navigation ETAs.
- No map provider, address search or road-routing service is configured.
- GPS locations come from browser geolocation while the driver uses the web application and grants permission. This is not native background tracking.
- GPS tests verify API behaviour, not physical device accuracy or every handset's permission behaviour.
- Safety checks record a driver declaration and transport administrator confirmation. They do not electronically inspect a vehicle, measure sobriety or independently validate physical licence documents.
- Backend tests primarily use isolated model mocks; a full production PostgreSQL/MongoDB integration and browser end-to-end suite are not part of the current CI workflow.
- Real Render deployment, production database connectivity and free-tier operational limits must be verified before the project is described as deployed.

## Development workflow

- Create a dedicated feature branch for each implementation issue.
- Open a pull request linked to the issue.
- Keep backend and frontend changes separated where the issue scope allows.
- Require the relevant GitHub Actions checks to pass before merging.
- Record actual limitations and external blockers instead of marking unsupported functionality as complete.


## Container images (GHCR)

The backend and frontend are built as separate images by `.github/workflows/publish-images.yml`. Pull requests run backend tests, frontend lint/build and both Docker image builds without publishing. A successful push to `main` (or a manual run on `main`) publishes both images to GitHub Container Registry using the source commit SHA as the immutable traceability tag, plus a convenience `latest` tag.

- Backend: `ghcr.io/laatuhaire/smartschool-transit-backend:sha-<commit-sha>`
- Frontend: `ghcr.io/laatuhaire/smartschool-transit-frontend:sha-<commit-sha>`

Replace `<commit-sha>` with the full Git commit SHA shown in the successful workflow run. The workflow uses the repository-scoped `GITHUB_TOKEN` with package-write permission; no separate registry password is committed. For Render image deployment, make both packages public in GitHub Packages or configure supported private-registry credentials in Render. Do not assume package visibility is automatically made public by the build workflow.
