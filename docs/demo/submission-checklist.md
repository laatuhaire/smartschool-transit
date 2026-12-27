# Final submission checklist

## Repository and Agile evidence

- [x] Root README and API documentation are current.
- [x] Sprint 5 parent #65 and Sprint 6 parent #66 have verified native expandable child relationships (8 and 17 children respectively).
- [x] Each completed implementation issue has its own branch and linked PR.
- [x] Each PR has backend/frontend CI evidence as appropriate.
- [x] Completed issues have Definition of Done and delivery history.
- [x] Deferred stretch work is explicitly closed as not planned, not falsely marked implemented.

## MVP functionality

- [ ] System Administrator first-run bootstrap and sign-in.
- [ ] Transport Administrator sign-in and school-scoped management.
- [ ] Student, guardian, vehicle, driver and pickup-point records.
- [ ] Planning generation, review, approval and vehicle capacity checks.
- [ ] Trip creation and driver assignment.
- [ ] Driver safety declaration and administrator confirmation.
- [ ] Driver AM pickup / PM drop-off and absence outcomes.
- [ ] Incident report, manager resolution and trip completion safeguards.
- [ ] Actual browser GPS submission and latest-location freshness, where permission is granted.
- [ ] Reports and audit history.
- [ ] Parent/Guardian sign-in and authenticated linked-student list.
- [ ] Parent/Guardian cannot view another guardian's students; empty/error states are clear.
- [ ] Parent portal displays only API-backed pickup information and does not invent trip status or notifications.

## Build, container and deployment evidence

- [x] Backend GitHub Actions tests pass.
- [x] Frontend GitHub Actions lint and production build pass.
- [x] Backend and frontend Docker images build.
- [x] GHCR images are tagged with the exact source commit SHA.
- [x] Render free-tier plan and temporary database limits are disclosed.
- [ ] If deployed after tutor review, record the actual frontend/backend URLs, health checks and production database read/write evidence. Local Docker CI smoke verification is not deployment evidence.
- [ ] Never expose JWT, PostgreSQL, Atlas or registry credentials in screenshots or logs.

## Presentation and academic submission

- [ ] Demo records are clearly labelled test data and contain no real children's personal data.
- [ ] Demonstration uses actual UI/API behaviour; no hidden database edits or fake GPS.
- [ ] Known limitations and deferred features are stated honestly.
- [ ] Screenshots or short screen recording are captured from the actual application.
- [ ] Final documentation and evidence are ready by 30 December 2026.


## Latest immutable GHCR release

- [x] Backend and frontend images published from commit `58c8c67ef0e2d01ee3cead1cf117282fdaca74dd` by [GHCR workflow run #52113949169](https://github.com/laatuhaire/smartschool-transit/actions/runs/52113949169).
- Backend: `ghcr.io/laatuhaire/smartschool-transit-backend:sha-58c8c67ef0e2d01ee3cead1cf117282fdaca74dd`.
- Frontend: `ghcr.io/laatuhaire/smartschool-transit-frontend:sha-58c8c67ef0e2d01ee3cead1cf117282fdaca74dd`.
- The Render Blueprint image references are being updated to this same verified source SHA; no live Render deployment is claimed.
