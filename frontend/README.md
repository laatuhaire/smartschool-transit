# SmartSchool Transit - Frontend

The browser-based interface for SmartSchool Transit, a role-based school transport management system designed for Ugandan schools.

## MVP Features
- User sign-in through the backend authentication API.
- Driver trip dashboard and trip details.
- Pre-trip safety declaration and trip start workflow.
- Browser geolocation reporting during active trips, subject to device permissions.
- Administrator workspace for transport operations.
- Vehicle GPS monitoring using the latest location reports received by the backend.

GPS monitoring displays reported coordinates and location freshness. A map-provider integration is not currently configured.

## Technology
- React 19
- Vite
- JavaScript
- CSS
- ESLint

## Requirements
- Node.js 24
- npm
- A running SmartSchool Transit backend

## Configuration
The API defaults to http://localhost:5000/api/v1.
To use another backend address, create a .env file in this directory containing:

VITE_API_BASE_URL=http://localhost:5000/api/v1

Do not commit environment files or credentials.

## Development
From the repository root, run:

    cd frontend
    npm ci
    npm run dev

## Available Commands
- npm run dev - Start the development server.
- npm run lint - Run ESLint.
- npm run build - Create a production build.
- npm run preview - Preview the production build.

## Continuous Integration
The Frontend CI GitHub Actions workflow installs dependencies, runs ESLint and builds the frontend for pull requests targeting main and pushes to main.

## Project Structure
- src/App.jsx - Application entry and driver workflow.
- src/AdminWorkspace.jsx - Administrator workspace and GPS monitoring.
- src/services/api.js - Backend API communication.
- src/App.css and src/index.css - Application styling.
- public/ - Public assets.

## Scope
This is the browser-based MVP interface. External integrations are only considered implemented when configured and verified.
