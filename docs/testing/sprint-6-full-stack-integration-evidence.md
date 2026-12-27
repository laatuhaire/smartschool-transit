# Sprint 6 full-stack integration and CI evidence

**Issue:** #81  
**Parent:** #66  
**Evidence date:** 27 December 2026

## CI workflows

- Backend: `.github/workflows/backend-ci.yml` installs locked dependencies and runs the backend test suite on pull requests and main updates.
- Frontend: `.github/workflows/frontend-ci.yml` installs the frontend lockfile, runs ESLint and creates the production Vite build.
- Both workflows are required evidence for this MVP. A successful frontend build is not evidence of a live backend/database connection.

## Merged full-stack delivery evidence

| Delivery | Pull request | Backend CI | Frontend CI |
|---|---:|---|---|
| Initial React administrator/driver workspaces | [#96](https://github.com/laatuhaire/smartschool-transit/pull/96) | Passed before merge | Passed before merge |
| Administrator safety confirmation | [#107](https://github.com/laatuhaire/smartschool-transit/pull/107) | [Passed](https://github.com/laatuhaire/smartschool-transit/actions/runs/52108607936/job/161126141497) | [Passed](https://github.com/laatuhaire/smartschool-transit/actions/runs/52108607862/job/161126141295) |
| Driver handover, incidents and completion | [#109](https://github.com/laatuhaire/smartschool-transit/pull/109) | [Passed](https://github.com/laatuhaire/smartschool-transit/actions/runs/52108558993/job/161125984984) | [Passed](https://github.com/laatuhaire/smartschool-transit/actions/runs/52108558785/job/161125984028) |
| Parent/Guardian family workspace | [#138](https://github.com/laatuhaire/smartschool-transit/pull/138) | Passed before merge | Passed before merge |
| Production CORS/security configuration | [#112](https://github.com/laatuhaire/smartschool-transit/pull/112) | [Passed](https://github.com/laatuhaire/smartschool-transit/actions/runs/52109614423/job/161129308464) | [Passed](https://github.com/laatuhaire/smartschool-transit/actions/runs/52109614406/job/161129308599) |

## API and authorization integration reviewed

- Frontend API base URL is configurable through `VITE_API_BASE_URL` and defaults to the same-origin `/api/v1` proxy for the Docker/Nginx deployment.
- API client sends the bearer token for authenticated requests and handles expired/unauthorized sessions.
- Backend role middleware and school/assigned-driver scope remain authoritative; UI visibility is not treated as security enforcement.
- Administrator and driver workspaces call real API routes rather than inventing trip or GPS records.
- Driver trip details include direction, route stops, stop events and incident history.
- Trip completion remains server-authoritative and rejects unresolved incidents or unaccounted students.
- GPS updates originate from browser geolocation while an active trip is running; this is not native background tracking.

## Database verification boundary

Backend route tests in the repository include mocked model layers. They provide useful authorization and contract regression coverage but do not prove that a deployed PostgreSQL database and MongoDB Atlas instance have been configured correctly or that production writes succeed.

The production persistence checks still required are:
- Confirm backend health against the configured PostgreSQL and MongoDB Atlas services.
- Perform a safe authenticated workflow that creates/updates an allowed record and reads it back through the API.
- Confirm a GPS point is written and retrieved from the configured production MongoDB database.
- Confirm no destructive migration, reset or volume deletion is used.

These checks belong to the Render deployment/smoke verification in #89 and require deployment configuration/credentials supplied by the project owner.

## Browser end-to-end verification boundary

No Playwright/Cypress browser E2E suite or manual browser session is currently evidenced. The current CI verifies backend tests, frontend lint and frontend production build. It does not prove every browser workflow end to end.

## Outcome

Backend and frontend CI are active and have passed on the cited feature PRs. The administrator and driver code is integrated against the API contracts. Production database persistence and live browser/device smoke tests remain pending deployment and must not be represented as completed until executed.


## Automated Docker Compose smoke verification

The full-stack container stack was also built and exercised by GitHub Actions on pull request #136:

- Workflow: [Build and smoke-test full local stack](https://github.com/laatuhaire/smartschool-transit/actions/runs/52112393117).
- Compose configuration validation passed.
- PostgreSQL, MongoDB, backend and frontend containers built and started successfully.
- Backend health endpoint passed.
- Nginx frontend health endpoint passed.
- Frontend-to-backend `/api/v1` proxy check passed.
- The workflow stopped services without deleting persistent database volumes.
- The same PR's backend tests, frontend lint/build, both Docker image builds and Render Blueprint validation all passed.

This verifies the local Docker Compose startup and API proxy path in a GitHub-hosted runner. It is not a live Render deployment, production Atlas persistence test, or browser E2E session.

## Updated remaining verification

- Production Render resource creation, protected GHCR credential, Atlas URI and actual PostgreSQL/Atlas read/write checks remain in #87/#89.
- The final demo guide and submission checklist are in `docs/demo/final-demo-script.md` and `docs/demo/submission-checklist.md`.
- GitHub's native sub-issue API verifies that Sprint 5 parent #65 contains all eight children (#67–#74), and Sprint 6 parent #66 contains all 17 children (#75–#89, #91 and #92). Both parents display their expandable child lists.


## Current deployment and demonstration decision — 27 December 2026

- Local Docker Compose is the approved immediate demonstration path while the tutor reviews Render/Atlas deployment on Monday, 28 December 2026.
- Full-stack Compose smoke test: [PR #136 workflow run #52112393117](https://github.com/laatuhaire/smartschool-transit/actions/runs/52112393117). The workflow started PostgreSQL, MongoDB, backend and frontend containers; verified backend/frontend health and the Nginx API proxy; then stopped services without deleting named volumes.
- Latest port-ready backend/frontend GHCR image publication: [run #52112608031](https://github.com/laatuhaire/smartschool-transit/actions/runs/52112608031). This proves image publication, not hosted service deployment.
- Demo guide update: [PR #144](https://github.com/laatuhaire/smartschool-transit/pull/144), merged. It explicitly distinguishes local Docker demonstration from Render production deployment.
- Issues #87 and #89 remain open pending tutor review and real production database/service checks. Issue #86 remains open for the actual browser walkthrough and presentation capture.
- No manual browser E2E, physical-phone certification, live Render deployment or production Atlas/PostgreSQL read/write test is claimed.
