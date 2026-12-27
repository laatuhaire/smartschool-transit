# Render deployment guide

## Deployment architecture

The Render Blueprint in the repository root defines three resources:

- `smartschool-transit-api`: free web service using the immutable GHCR backend image.
- `smartschool-transit-web`: free web service using the immutable GHCR frontend image and Nginx API proxy.
- `smartschool-transit-postgres`: free PostgreSQL 17 database with internal-only access.

MongoDB remains on MongoDB Atlas. The Atlas connection string is prompted as a secret. Render generates the JWT secret automatically; neither value is committed.

## Before creating the Blueprint

### 1. Configure the private GHCR registry credential

The GHCR packages are not assumed to be public. In Render:

1. Open **Workspace Settings → Container Registry Credentials**.
2. Add a credential named exactly `ghcr`.
3. Use GitHub username `laatuhaire`.
4. Use a GitHub personal access token (classic) with only the `read:packages` scope.
5. Store the token only in Render's credential form. Do not paste it into GitHub, this repository or this chat.

The Blueprint references this workspace-level credential for both private images.

### 2. Prepare MongoDB Atlas

- Create/use an M0 free cluster.
- Create a database user with only the required read/write access to the SmartSchool Transit database.
- Add the Render API service's outbound IP ranges to the Atlas network access list.
- Copy the `mongodb+srv://` connection string and include the intended database name.
- Keep the URI private; enter it only when the Render Blueprint prompts for `MONGODB_ATLAS_URI`.

Do not commit the Atlas URI or database password.

### 3. Create the Render Blueprint

1. Push/merge the Render Blueprint to the repository's `main` branch.
2. In Render, choose **New → Blueprint** and connect `laatuhaire/smartschool-transit`.
3. Review the three resources. Confirm that both web services and the PostgreSQL database use the `free` plan.
4. Enter the prompted `MONGODB_ATLAS_URI` and `CORS_ORIGINS` values. For `CORS_ORIGINS`, use the exact HTTPS frontend URL shown by Render (for example `https://smartschool-transit-web.onrender.com`). Render generates `JWT_SECRET` automatically.
5. Apply the Blueprint and wait for the database and both services to become healthy.

The backend container runs `sequelize-cli db:migrate` before starting the API. It receives the Render PostgreSQL `DATABASE_URL` connection string and the protected Atlas URI. The frontend's Nginx proxy receives the backend's private `host:port` through `API_UPSTREAM` and forwards requests over Render's private network.

Both Render web services are configured to listen on `PORT=10000`. The backend binds to `0.0.0.0`; the frontend Nginx template substitutes the configured port and uses the internal backend `hostport` reference. The local Compose stack overrides these ports to 5000 (API) and 80 (Nginx) while preserving its existing host mappings.

## Pinned images

The Blueprint pins both services to the same verified main commit with managed-Postgres URL support:

`10b4aabca97fe7f706d9d8e27b496059388ac9e1`

- Backend: `ghcr.io/laatuhaire/smartschool-transit-backend:sha-10b4aabca97fe7f706d9d8e27b496059388ac9e1`
- Frontend: `ghcr.io/laatuhaire/smartschool-transit-frontend:sha-10b4aabca97fe7f706d9d8e27b496059388ac9e1`

To deploy a later release, update both image URLs to the same successful main-branch publication SHA. Do not use `latest` as the production pin.

## Smoke-test checklist

After deployment, verify:

- `https://smartschool-transit-api.onrender.com/api/v1/health` returns a healthy response.
- `https://smartschool-transit-web.onrender.com` loads the browser application.
- The frontend can reach the API through its same-origin `/api/v1` proxy.
- Initial System Administrator setup works once; then sign-in and role provisioning work.
- An administrator can manage school data, review a plan and create/assign a trip.
- A driver can sign in, submit a safety declaration, wait for manager confirmation, start a trip, record outcomes and report incidents.
- A manager can confirm safety and resolve incidents; incomplete trips remain blocked.
- GPS reports are persisted to Atlas and the latest location endpoint returns the stored coordinates.
- No secrets appear in build logs, browser assets or GitHub commits.

Record the deployed URLs, image SHAs, deployment logs and test evidence in issue #89. A successful Blueprint sync alone is not proof of a working deployment.

## Free-tier limitations

This Blueprint deliberately selects free plans:

- Render free web services spin down after 15 minutes without inbound traffic; the first request after sleep can be delayed while the service wakes.
- Render free PostgreSQL is temporary (30 days) and has a 1 GB storage limit. It is suitable for a short student demonstration, not long-term production data.
- Export the PostgreSQL database before the free database expires. Do not rely on it as permanent storage.
- Atlas M0 has its own free-tier storage and throughput limits.
- Do not upgrade to a paid plan for this student MVP without explicit approval.

See the official [Render free instance documentation](https://render.com/docs/free) and [Render PostgreSQL documentation](https://render.com/docs/postgresql).
