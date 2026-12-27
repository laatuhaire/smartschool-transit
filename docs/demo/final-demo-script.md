# SmartSchool Transit MVP demonstration script

**Target presentation window:** 28–30 December 2026  
**Recommended duration:** 7–10 minutes  
**Demonstration mode for the current showcase:** local Docker Compose. Render deployment is intentionally paused pending tutor review on Monday, 28 December 2026.

## Before the demonstration

1. Use a clean demo school and accounts. Prefix demo records with `DEMO` so they cannot be confused with real school data.
2. Start the full Docker Compose stack or confirm that the Render frontend, backend, PostgreSQL and Atlas checks are healthy.
3. Create the first System Administrator through the first-run setup screen/API. Do not use shared/default credentials.
4. Create a Transport Administrator and a Driver account with the required school and driver-profile relationships.
5. Create a small set of demo students, guardian links, pickup points and an active vehicle with a valid capacity. Create a Parent/Guardian login linked to one demo student.
6. Use only test data. Do not enter real children's names, addresses, phone numbers or medical details.
7. On the driver's browser, grant location permission only if you intend to show actual browser GPS. Do not inject or fabricate coordinates.

## Walkthrough

### 1. Administrator sign-in and school setup

- Sign in as the System Administrator.
- Show the role-aware administrator workspace and school settings.
- Open the account/management areas and show the demo driver, vehicle, students and pickup points.
- Explain that role, school and assigned-trip access is enforced by the backend, not merely by hidden UI controls.

### 2. Planning and vehicle allocation

- Open planning and generate a small AM plan for the demo students.
- Show student grouping, capacity-aware vehicle assignment and the route sequence.
- Point out any ride-time pre-check warnings and the configured buffer/arrival window.
- Review and approve the plan before creating the trip.
- Explain that distance/time estimates use straight-line Haversine calculations, not road-navigation ETAs.

### 3. Trip creation and safety handover

- Create a trip from the approved route and assign the demo driver and active vehicle.
- Sign out of the administrator workspace and sign in as the assigned driver in a phone-sized browser view.
- Open the assigned trip and submit the driver's safety declaration.
- Return to the administrator workspace, select the trip and confirm the declaration after reviewing the recorded licence and inspection status.
- Return to the driver view and refresh trip details. Show that Start trip becomes available only after the administrator confirmation is present.

### 4. Driver trip operation

- Start the trip as the assigned driver.
- If showing GPS, allow the browser to share its actual location and show the last-received coordinates and freshness. Do not claim native background tracking or a live map.
- Record the correct AM pickup or PM drop-off outcome for a demo student.
- If demonstrating absence, provide a clear reason and show the saved outcome.
- Explain that a student must be on the trip's route and duplicate stop outcomes are rejected.

### 5. Incident handling and completion

- Report a demo incident from the active trip.
- Sign in as the Transport Administrator and show the incident with its trip, reporter and timestamp.
- Record a resolution outcome as the administrator.
- Return to the driver and complete the trip only after all route students have an outcome and all incidents are resolved.
- Show the trip history/report/audit entry created by the workflow.

### 6. Parent/Guardian family workspace

- Sign in with the Parent/Guardian account linked to the demo student.
- Show that the portal loads only students linked to this authenticated guardian profile.
- Open the student card and show the class, age group, ride-time limit and active registered pickup-point labels/coordinates.
- If no student is linked, show the honest empty state and explain that the school transport administrator must create the guardian relationship.
- Explain that the current guardian API does not expose trip progress, notifications or a live map, so the portal does not invent or display those details.

### 7. Close with honest limitations

State clearly:
- The browser MVP has separate administrator, driver and Parent/Guardian workspaces. Parent/Guardian access is limited to linked students and available pickup-point information.
- There is no configured map provider, address search, road routing or live map.
- GPS is browser geolocation while the driver uses the app and grants permission; native background tracking is not implemented.
- The safety workflow records a driver declaration and administrator confirmation; it does not measure sobriety or electronically inspect a vehicle or physical licence.
- Real-time push updates are deferred; the dashboard uses its supported polling/refresh behaviour.
- Render free web services can sleep after inactivity, and the free PostgreSQL database is temporary. If presenting locally, say it is a local Docker demonstration rather than a deployed production service.

## Current deployment decision — tutor review Monday, 28 December 2026

For the current showcase, use the local Docker Compose stack for the complete browser walkthrough. Render deployment and production Atlas/PostgreSQL provisioning are intentionally paused until the tutor reviews the approach on Monday. Do not create hosted resources, enter production secrets, or present the Blueprint as a live deployment before that review.

Say explicitly: “This is the working local Docker demonstration of the SmartSchool Transit browser MVP. The separate Render and production database deployment is prepared in the repository but is awaiting tutor review.” Do not show a guessed hosted URL, fabricated health response or simulated database record.

The local Compose smoke test has passed in GitHub Actions (PR #140, run #52112393117). This verifies container startup, health endpoints and the frontend API proxy in CI; it is not a physical-device browser E2E test or production deployment check.

## Evidence to capture

- Administrator workspace showing actual demo-school records.
- Approved plan and generated route/vehicle allocation.
- Driver phone-width trip view and actual safety declaration status.
- Administrator safety confirmation and driver start readiness.
- Actual GPS freshness if device permission is granted.
- Student stop outcomes, incident resolution and completed trip.
- Relevant CI runs and GHCR image SHA tags.
- Deployment health and database read/write evidence only if those checks have genuinely passed.


## Latest verified container and image evidence

- The GitHub Actions full-stack Compose smoke test passed on PR #136: [run #52112393117](https://github.com/laatuhaire/smartschool-transit/actions/runs/52112393117). It started PostgreSQL, MongoDB, backend and frontend; verified backend health, frontend health and the Nginx API proxy; then stopped services without deleting volumes.
- Latest port-ready images were published from commit `58c8c67ef0e2d01ee3cead1cf117282fdaca74dd` by [GHCR run #52113949169](https://github.com/laatuhaire/smartschool-transit/actions/runs/52113949169).
- Backend image: `ghcr.io/laatuhaire/smartschool-transit-backend:sha-58c8c67ef0e2d01ee3cead1cf117282fdaca74dd`.
- Frontend image: `ghcr.io/laatuhaire/smartschool-transit-frontend:sha-58c8c67ef0e2d01ee3cead1cf117282fdaca74dd`.
- Render Blueprint is SHA-pinned and validated, but live Render services, Atlas/Postgres persistence and the presentation recording are still outstanding. Do not describe them as deployed.
