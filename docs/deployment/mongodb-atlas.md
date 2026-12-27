# MongoDB Atlas production setup

**Sprint issue:** #87  
**Parent:** #66  
**Purpose:** configure production MongoDB for GPS location points and audit entries. Local development continues to use the MongoDB 8 Compose service.

## 1. Create a free Atlas deployment

1. Sign in to MongoDB Atlas and create a project for SmartSchool Transit.
2. Create an M0 shared/free cluster in a region reasonably close to the Render backend region, where the free tier is available.
3. Create a database user dedicated to this application. Grant only the required read/write access to the `smartschool_transit` database; do not use an Atlas account owner credential.
4. Keep the database username and password private. URL-encode special characters when placing them in a connection URI.

Atlas free-cluster availability and region options can change. Confirm the current limits in the Atlas dashboard before creating the cluster.

## 2. Configure network access

1. In Atlas, open **Network Access**.
2. Add the outbound IP ranges displayed for the deployed Render backend service, if Render provides a sufficiently narrow range for the selected plan/region.
3. Do not commit an Atlas IP allowlist or connection credential to this repository.
4. Do not leave unrestricted `0.0.0.0/0` access enabled as a default. If the selected free hosting plan does not provide a suitably narrow stable outbound range, document that limitation and make an explicit risk decision before widening access.

The backend must be able to reach Atlas on the MongoDB connection port. A healthy Render web service does not by itself prove that Atlas connectivity works.

## 3. Set the production connection string

In Render, open the backend service's environment settings and add:

- Key: `MONGODB_ATLAS_URI`
- Value: the Atlas driver connection string for the `smartschool_transit` database.

The URI should identify the application database, for example:

```text
mongodb+srv://<application-user>:<url-encoded-password>@<cluster-host>/smartschool_transit?retryWrites=true&w=majority
```

This is a format example only. Replace every placeholder in Render's protected environment settings. Never commit a real URI or password.

The backend's `src/config/mongo.js` explicitly selects:
- `MONGODB_URI` for development/test.
- `MONGODB_ATLAS_URI` for production.

The application must fail safely if the production Atlas URI is missing. Connection errors must not print credentials.

## 4. Verify real GPS persistence

After the backend is deployed and connected:

1. Sign in with a real test Driver account assigned to a test trip.
2. Complete the supported safety/readiness process and start the trip.
3. Grant the browser location permission when prompted. Use an actual device/browser location; do not submit fabricated coordinates.
4. Confirm the driver browser reports a successful GPS submission from `POST /api/v1/trips/:tripId/location`.
5. Sign in as the same-school Transport Administrator and request `GET /api/v1/trips/:tripId/location`.
6. Confirm the returned point has a server `received_at` timestamp and a truthful `age_seconds` / `is_stale` value.
7. Confirm the same workflow continues to use MongoDB Atlas after a backend restart/redeploy.

Audit entries are also stored in MongoDB. Do not claim production persistence until the deployed service's successful connection and a real read/write have been verified.

## 5. Data safety and limitations

- Keep local MongoDB Docker and production Atlas data separate.
- Never run a database reset, drop, volume deletion or destructive migration as part of connectivity verification.
- The Atlas M0 free tier has provider-defined storage, throughput and backup limitations. Check the current Atlas dashboard terms.
- Browser GPS depends on permission and device/browser availability; it is not native background tracking.
- A persisted GPS point does not create a live map. No map provider is configured.

## Evidence to record in issue #87

- Atlas project/cluster region and tier (no credentials).
- Confirmation that the dedicated database user and network allowlist are configured.
- Render backend service name and the fact that `MONGODB_ATLAS_URI` is stored as a protected secret (never its value).
- Successful backend health response.
- A successful real GPS POST followed by the authorised latest-location GET.
- Workflow/deployment timestamp and commit-SHA image tag.
