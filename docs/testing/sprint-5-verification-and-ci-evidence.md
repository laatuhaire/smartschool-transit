# Sprint 5 backend verification and CI evidence

**Parent issue:** #65  
**Verification issue:** #74  
**Evidence date:** 27 December 2026  
**Repository:** https://github.com/laatuhaire/smartschool-transit

## Automated verification workflow

### Backend CI

Workflow: `.github/workflows/backend-ci.yml`

- Runs on pull requests targeting `main` and pushes to `main`.
- Uses GitHub-hosted Ubuntu runners and Node.js 24.
- Installs the locked dependencies with `npm ci`.
- Runs the complete backend test command with `npm test`.

### Frontend CI

Workflow: `.github/workflows/frontend-ci.yml`

- Runs on pull requests targeting `main` and pushes to `main`.
- Uses Node.js 24 and the frontend lockfile.
- Runs `npm ci`, `npm run lint` and `npm run build` from `frontend/`.

Backend tests are not run on the user's Windows machine. GitHub Actions is the automated merge gate.

## Focused Sprint 5 test coverage

The current test files contain the following focused cases:

| Test file | Test cases | Coverage |
|---|---:|---|
| `tests/planning.test.js` | 24 | Authentication, plan generation, capacity, deterministic grouping, ride-limit pre-check, AM/PM stop order, planning buffer, arrival-window reporting, invalid coordinates/settings and approval/version history |
| `tests/trips.test.js` | 25 | Trip creation, duplicate route/date protection, driver assignment, manager-confirmed safety, vehicle readiness, AM/PM stop outcomes, unaccounted students, cancellation, incidents and incident resolution |
| `tests/gps.test.js` | 10 | Authenticated GPS submission, assigned-driver and school scope, active-trip restrictions, coordinate validation, latest-location retrieval and missing-location response |
| `tests/reports.test.js` | 11 | School-scoped trip/incident reports, filters, audit history, trip-specific history, role restrictions and date validation |
| **Total** | **70** | Focused planning, trip, GPS and reporting cases |

These are focused case counts from the named test files, not a code-coverage percentage.

## Sprint 5 pull-request CI evidence

Both backend and frontend checks completed successfully on the final head commit of each merged pull request:

| Issue | Pull request | Backend CI | Frontend CI |
|---|---|---|---|
| #67 | [#97](https://github.com/laatuhaire/smartschool-transit/pull/97) | [Passed](https://github.com/laatuhaire/smartschool-transit/actions/runs/52106216805) | [Passed](https://github.com/laatuhaire/smartschool-transit/actions/runs/52106216868) |
| #68 | [#98](https://github.com/laatuhaire/smartschool-transit/pull/98) | [Passed](https://github.com/laatuhaire/smartschool-transit/actions/runs/52106339973) | [Passed](https://github.com/laatuhaire/smartschool-transit/actions/runs/52106339974) |
| #69 | [#99](https://github.com/laatuhaire/smartschool-transit/pull/99) | [Passed](https://github.com/laatuhaire/smartschool-transit/actions/runs/52106481513) | [Passed](https://github.com/laatuhaire/smartschool-transit/actions/runs/52106481541) |
| #70 | [#100](https://github.com/laatuhaire/smartschool-transit/pull/100) | [Passed](https://github.com/laatuhaire/smartschool-transit/actions/runs/52106826894) | [Passed](https://github.com/laatuhaire/smartschool-transit/actions/runs/52106826922) |
| #71 | [#101](https://github.com/laatuhaire/smartschool-transit/pull/101) | [Passed](https://github.com/laatuhaire/smartschool-transit/actions/runs/52107150357) | [Passed](https://github.com/laatuhaire/smartschool-transit/actions/runs/52107150518) |
| #72 | [#103](https://github.com/laatuhaire/smartschool-transit/pull/103) | [Passed](https://github.com/laatuhaire/smartschool-transit/actions/runs/52107590196) | [Passed](https://github.com/laatuhaire/smartschool-transit/actions/runs/52107590207) |
| #73 | [#104](https://github.com/laatuhaire/smartschool-transit/pull/104) | [Passed](https://github.com/laatuhaire/smartschool-transit/actions/runs/52107866703) | [Passed](https://github.com/laatuhaire/smartschool-transit/actions/runs/52107866705) |

PR #100 had an intermediate backend CI failure caused by a syntax error in the first revision. The branch was corrected, the final head commit passed both checks, and only that verified revision was merged.

## Verification limitations

The following are not covered by the current automated CI workflows:

- The route, trip, GPS and report tests primarily use in-memory model mocks. They do not prove a live PostgreSQL/MongoDB integration or production data migration.
- The CI workflows do not currently run a browser end-to-end suite.
- GPS tests verify the API contract; they do not validate physical device accuracy, permissions on every handset or background tracking.
- No map provider, road-network routing or live map display is configured.
- Planning distances and travel times are labelled Haversine straight-line estimates, not road-route measurements.
- The safety workflow records a driver declaration and manager confirmation; it does not electronically inspect a vehicle, measure sobriety or independently validate physical documents.

These limitations must be stated in the demonstration. They are not evidence that an unimplemented integration is working.

## Verification outcome

Sprint 5 planning, trip lifecycle, GPS and report test suites execute in the backend CI workflow. The focused fixes in issues #67–#73 were merged only after their final PR-head backend and frontend checks passed. No local Windows test-suite execution was used as a merge gate.
