# GitHub Container Registry (GHCR)

## Image names

The workflow publishes two separate packages:

- Backend: `ghcr.io/laatuhaire/smartschool-transit-backend`
- Frontend: `ghcr.io/laatuhaire/smartschool-transit-frontend`

Each successful main-branch publication receives:
- `sha-<full-commit-sha>` for immutable source traceability.
- `latest` as a convenience tag for the default branch.

The immutable SHA tag is the deployment reference. Do not deploy using `latest` alone.

## Publishing

Workflow: `.github/workflows/publish-images.yml`

1. Backend dependencies install and `npm test` must pass.
2. Frontend dependencies install, ESLint and production build must pass.
3. Both Docker images are built.
4. Pull requests build images without publishing.
5. Only a successful push to `main` logs in with the repository-scoped `GITHUB_TOKEN` and publishes both packages.

The workflow requires only the built-in token and `packages: write`; no personal access token is stored in the repository.

## Pull commands

Replace the SHA with the full commit SHA reported by the successful workflow run:

```powershell
docker pull ghcr.io/laatuhaire/smartschool-transit-backend:sha-<commit-sha>
docker pull ghcr.io/laatuhaire/smartschool-transit-frontend:sha-<commit-sha>
```

For Render image deployment, set `BACKEND_IMAGE` and `FRONTEND_IMAGE` to the immutable SHA-tagged references in the production service configuration.

## Package visibility

After the first successful publication, review each package's GitHub Packages settings. If Render will pull without registry credentials, set both packages to public. If they remain private, configure Render's supported registry authentication securely; never place a registry token in a Dockerfile, image layer or frontend variable.

## Security

- No database passwords, JWT secrets, Atlas URIs or Render tokens are passed as build arguments.
- The backend image copies runtime source and the Sequelize CLI configuration needed for migrations.
- The frontend image contains compiled public browser assets only; never put secrets in Vite variables.
- The workflow publishes only after the backend and frontend checks pass.
