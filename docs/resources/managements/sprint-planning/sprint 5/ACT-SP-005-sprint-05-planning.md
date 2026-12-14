# Sprint Planning Meeting Minutes – Sprint 5

**Document Code:** ACT-SP-005  
**Project:** SmartSchool Transit API  
**Sprint:** Sprint 5 – Backend Foundation  
**Planning Date:** 2026-12-13  
**Sprint Start Date:** 2026-12-14  
**Sprint End Date:** 2026-12-18  
**Sprint Duration:** 5 working days (1 week, Monday to Friday)  
**Scrum Master:** Atuhaire Lucky Abigail  
**Product Owner:** Not assigned (individual project). Cristian Camilo Corte Ortiz acts as project reviewer.  
**Development Team:** Atuhaire Lucky Abigail (individual project)  
**Repository:** https://github.com/laatuhaire/smartschool-transit  
**GitHub Project:** https://github.com/users/laatuhaire/projects/2

---

## 1. Sprint Goal

**Sprint Goal:**

Deliver a containerized backend foundation: a Node.js and Express API connected to PostgreSQL running in Docker, with the schema of the database diagram created through migrations, seed data, an initial versioned API, and automated tests that run in GitHub Actions on every pull request.

The sprint goal must be:
- Clear and understandable to all team members.
- Focused on a specific and achievable outcome.
- Aligned with the project's overall objectives.
- Realistic considering the sprint duration and team capacity.

**Expected Outcome:**

A backend that starts with one command (docker compose up --build), creates all the tables of the database diagram, answers a health request, and passes its automated tests in CI. Every issue is developed in its own branch and merged through a pull request.

## 2. Selected Product Backlog Items

List the user stories, requirements, or backlog items selected
for this sprint.

| ID | User Story / Backlog Item | GitHub Issue | Priority | SP |
|---|---|---|---|---|
| SST-S5-01 | Select and document the backend technology | #13 | High | 90 |
| SST-S5-02 | Set up the backend project structure | #14 | High | 180 |
| SST-S5-03 | Configure the environment variables | #15 | High | 90 |
| SST-S5-04 | Containerize the backend and PostgreSQL with Docker Compose | #16 | High | 180 |
| SST-S5-05 | Configure the PostgreSQL connection with Sequelize | #17 | High | 90 |
| SST-S5-06 | Implement the database schema with migrations | #18 | High | 180 |
| SST-S5-07 | Implement the relationships and constraints | #19 | High | 180 |
| SST-S5-08 | Seed the initial data | #20 | Medium | 90 |
| SST-S5-09 | Establish the initial API structure | #21 | High | 180 |
| SST-S5-10 | Test the backend and database connectivity and set up CI | #22 | High | 180 |
|  | **Total** |  |  | **1440** |

**Story Points Summary:**

- Total Story Points: 1440 (effort points, 1 point = 1 minute of estimated work, equal to 24 hours)
- Number of Selected Issues: 10
- Sprint Capacity: 1500 Story Points (one developer, five working days of about five hours)

**Important Considerations:**

- All selected items must belong to the Product Backlog.
- Each item must have a clear description and objective.
- Priorities must be agreed upon with the Product Owner. In this individual project the priority follows the Capstone roadmap and the instructor's guidance.
- Story Points must represent relative effort and complexity.
- The team must consider its actual capacity before committing.
- The parent issue "[SST-S5] Backend Foundation" (#12) groups the ten sub-issues; the issue numbers assume that the parent is created first.
- Product Backlog items not selected for this sprint: authentication and role-based access, the core API (students, guardians, vehicles, drivers, pickup points), the route planning engine, the trip lifecycle, and the web client.

## 3. Task Breakdown and Assignments

Decompose the selected backlog items into smaller technical
or organizational tasks.

| ID | Task Description | Related Issue | Assignee | Estimate |
|---|---|---|---|---|
| TASK-001 | Write ADR-001 (backend stack) | SST-S5-01 | Atuhaire Lucky Abigail | 0.75 h |
| TASK-002 | Write ADR-002 (database) | SST-S5-01 | Atuhaire Lucky Abigail | 0.75 h |
| TASK-003 | Create folders and package.json | SST-S5-02 | Atuhaire Lucky Abigail | 1.5 h |
| TASK-004 | Install dependencies and commit the lock file | SST-S5-02 | Atuhaire Lucky Abigail | 1.5 h |
| TASK-005 | Write .env.example | SST-S5-03 | Atuhaire Lucky Abigail | 0.75 h |
| TASK-006 | Write and test the configuration module | SST-S5-03 | Atuhaire Lucky Abigail | 0.75 h |
| TASK-007 | Write the Dockerfile | SST-S5-04 | Atuhaire Lucky Abigail | 1.5 h |
| TASK-008 | Write docker-compose.yml and test the startup | SST-S5-04 | Atuhaire Lucky Abigail | 1.5 h |
| TASK-009 | Create the Sequelize instance | SST-S5-05 | Atuhaire Lucky Abigail | 0.75 h |
| TASK-010 | Configure Sequelize CLI | SST-S5-05 | Atuhaire Lucky Abigail | 0.75 h |
| TASK-011 | Create the migrations | SST-S5-06 | Atuhaire Lucky Abigail | 1.5 h |
| TASK-012 | Run and roll back the migrations in the container | SST-S5-06 | Atuhaire Lucky Abigail | 1.5 h |
| TASK-013 | Create the models | SST-S5-07 | Atuhaire Lucky Abigail | 1 h |
| TASK-014 | Define the associations | SST-S5-07 | Atuhaire Lucky Abigail | 1 h |
| TASK-015 | Add the constraints migration | SST-S5-07 | Atuhaire Lucky Abigail | 1 h |
| TASK-016 | Write the seeder | SST-S5-08 | Atuhaire Lucky Abigail | 0.75 h |
| TASK-017 | Run it in the container and check the data | SST-S5-08 | Atuhaire Lucky Abigail | 0.75 h |
| TASK-018 | Write app.js and the middleware | SST-S5-09 | Atuhaire Lucky Abigail | 1.5 h |
| TASK-019 | Write the health route, controller and service | SST-S5-09 | Atuhaire Lucky Abigail | 1.5 h |
| TASK-020 | Write the tests | SST-S5-10 | Atuhaire Lucky Abigail | 1.5 h |
| TASK-021 | Write the CI workflow and add the repository secrets | SST-S5-10 | Atuhaire Lucky Abigail | 1.5 h |
|  | **Total Estimated Effort** |  |  | **24 h** |

**Task Breakdown Guidelines:**

- Tasks must contribute to completing a selected backlog item.
- Each task must have a clear and actionable description.
- Assign a responsible team member to each task.
- Estimates should represent the expected working time.
- Avoid creating tasks that are too broad or difficult to track.
- Identify dependencies between tasks when applicable.

**Task Dependencies:** Issues are developed in order: SST-S5-01 to SST-S5-03 prepare the technology, the structure, and the configuration; SST-S5-04 (Docker) and SST-S5-05 (database connection) follow; SST-S5-06 (schema) depends on SST-S5-05; SST-S5-07 and SST-S5-08 depend on SST-S5-06; SST-S5-09 (API) depends on SST-S5-05; SST-S5-10 (tests and CI) depends on all the previous issues.

**Note:** Story Points and estimated hours represent different
concepts. Story Points measure relative effort, complexity,
and uncertainty, while hours estimate working time.

## 4. Acceptance Criteria

Define the conditions that must be satisfied for each selected
user story or backlog item to be considered complete.

### SST-S5-01 – Select and document the backend technology

**Description:**

Decide the technology stack of the backend and record it, together with the technologies that are deliberately postponed, so that every technical choice is justified in writing as the course guidelines require.

**Acceptance Criteria:**

- [ ] The ADR template of the guidelines (Appendix C) is used for both records.
- [ ] ADR-001 states the decision: Node.js, Express.js, REST API under /api/v1, JWT, Docker.
- [ ] ADR-002 states the decision: PostgreSQL with Sequelize migrations, running in a container.
- [ ] The postponed technologies (GraphQL, Socket.IO, MongoDB, OSRM) are listed with the reason and the condition for adding them later.
- [ ] Both records are linked from the README.

**Technical Considerations:**

- Course guidelines sections 6.3 and 7.2 (justify decisions, avoid unnecessary complexity).
- Time available: the decision must be realistic for the remaining weeks.
- The project definition must be updated if the instructor confirms the reduced scope.
- Branch: feat/SST-S5-01-backend-technology-adr.

### SST-S5-02 – Set up the backend project structure

**Description:**

Create the backend folder with the layered structure (routes, controllers, services, models, middleware, config, migrations, seeders, tests) and the package configuration.

**Acceptance Criteria:**

- [ ] The folder backend/ contains src/ with routes, controllers, services, models, middleware, config, migrations, seeders and tests/.
- [ ] package.json defines the scripts start, dev, migrate, seed and test.
- [ ] npm install finishes without errors and package-lock.json is committed.
- [ ] npm run dev starts the server on the configured port and answers a request.
- [ ] The root .gitignore excludes node_modules and .env.

**Technical Considerations:**

- Layered architecture: routes -> controllers -> services -> models (guidelines section 4.4).
- Use the minimal server of stages/S5-02-minimal-server.js for this issue; it is replaced in issue S5-09.
- Branch: feat/SST-S5-02-backend-project-structure.

### SST-S5-03 – Configure the environment variables

**Description:**

Move every configuration value (port, database, secrets) to environment variables, with a documented .env.example and a configuration module that validates them.

**Acceptance Criteria:**

- [ ] A .env.example lists every variable with a safe placeholder value.
- [ ] The real .env file is ignored by Git and no secret is committed.
- [ ] src/config/index.js reads and validates the variables.
- [ ] Starting the app with a missing required variable fails with a message that names the variable.
- [ ] The README explains how to create .env from .env.example.

**Technical Considerations:**

- Never commit credentials (course rule).
- Different values per environment: development, test, production.
- Branch: feat/SST-S5-03-environment-variables.

### SST-S5-04 – Containerize the backend and PostgreSQL with Docker Compose

**Description:**

Run the database and the backend in containers so that nothing runs locally and the system behaves the same on Windows and on a Linux server, as requested by the instructor.

**Acceptance Criteria:**

- [ ] docker-compose.yml defines the services db (PostgreSQL 17) and backend.
- [ ] The database data is stored in a named volume and survives container recreation.
- [ ] The backend starts only after the database health check passes.
- [ ] The backend image runs as the non-root node user.
- [ ] A .dockerignore file excludes node_modules, .git and .env.
- [ ] The README explains how to start, stop and reset the containers.

**Technical Considerations:**

- Services reach each other by service name (the backend connects to host db).
- In this issue comment out the command line of the backend service; it is enabled in issue S5-06.
- Docker Desktop with WSL 2 is required on Windows.
- Branch: feat/SST-S5-04-docker-environment.

### SST-S5-05 – Configure the PostgreSQL connection with Sequelize

**Description:**

Connect the backend to PostgreSQL through Sequelize and prepare the Sequelize CLI so that migrations and seeders can run.

**Acceptance Criteria:**

- [ ] src/database.js creates the Sequelize instance from the environment variables.
- [ ] .sequelizerc and src/config/database.js allow npx sequelize-cli to run.
- [ ] A function checks the connection and logs a failure without printing the password.
- [ ] The server logs whether the database connection succeeded at startup.

**Technical Considerations:**

- Use sequelize and pg. Use bound parameters or the ORM only, never string concatenation.
- Connection settings come from the environment (issue S5-03).
- Branch: feat/SST-S5-05-postgresql-connection.

### SST-S5-06 – Implement the database schema with migrations

**Description:**

Create every table of the Database Diagram with Sequelize migrations, in an order that respects the foreign keys.

**Acceptance Criteria:**

- [ ] There is one migration per table, 25 in total, in dependency order.
- [ ] Column names and simple types (int, varchar, text, date, time, datetime, double, boolean) match the Database Diagram.
- [ ] Primary keys, foreign keys and unique columns are defined.
- [ ] npm run migrate works on an empty database inside the container.
- [ ] npm run migrate:undo removes all tables without errors.
- [ ] Enable the migration command in docker-compose.yml.

**Technical Considerations:**

- The two collections planned for MongoDB (location points and audit entries) are tables in PostgreSQL in this version (ADR-002).
- Foreign keys use ON DELETE RESTRICT so that history is preserved.
- Branch: feat/SST-S5-06-database-schema.

### SST-S5-07 – Implement the relationships and constraints

**Description:**

Define the Sequelize models with their associations and add the database constraints that enforce the business rules.

**Acceptance Criteria:**

- [ ] One Sequelize model exists for each table and models/index.js loads them.
- [ ] Associations match the relationships of the diagram (one to many, many to many between students and guardians).
- [ ] A CHECK constraint rejects a vehicle with zero seats and coordinates outside the valid range.
- [ ] State columns accept only the values of the lifecycle (trip, plan, stop status).
- [ ] A unique partial index allows only one active pickup point per student.
- [ ] A test inserts invalid data and the database rejects it.

**Technical Considerations:**

- Business rules BR-01, BR-12 and BR-24 of the project definition.
- Constraints are added with a separate migration so that they are visible in the history.
- Branch: feat/SST-S5-07-relationships-constraints.

### SST-S5-08 – Seed the initial data

**Description:**

Create a seeder with fictional demonstration data: the two roles, a demo school with default settings, three vehicles and one administrator.

**Acceptance Criteria:**

- [ ] The roles Administrator and Driver exist after seeding.
- [ ] The demo school has default settings (ride limit 30 minutes and the other rules).
- [ ] Three demo vehicles exist.
- [ ] One demo administrator exists with a hashed password read from SEED_ADMIN_PASSWORD.
- [ ] All data is fictional and no real credential is committed.
- [ ] npm run seed works inside the container.

**Technical Considerations:**

- bcryptjs for the password hash.
- The seeder does not set ids, so that the database sequences stay correct.
- Branch: feat/SST-S5-08-seed-initial-data.

### SST-S5-09 – Establish the initial API structure

**Description:**

Build the versioned API skeleton with security middleware, centralized error handling and a health endpoint.

**Acceptance Criteria:**

- [ ] The API is mounted under /api/v1.
- [ ] helmet, cors with explicit origins, a request size limit and a rate limit are configured.
- [ ] GET /api/v1/health returns the API and database status.
- [ ] An unknown route returns 404 with a JSON error.
- [ ] An unexpected error returns 500 with a generic message and no internal detail.
- [ ] The structure follows routes, controllers and services.

**Technical Considerations:**

- Error format: { error: { message, details } }.
- Replace the minimal server of issue S5-02 with app.js and server.js.
- Branch: feat/SST-S5-09-initial-api-structure.

### SST-S5-10 – Test the backend and database connectivity and set up CI

**Description:**

Add automated tests for the API and the database, and a GitHub Actions workflow that runs them on every pull request.

**Acceptance Criteria:**

- [ ] Tests check the health endpoint, the 404 JSON error, the existence of all 25 tables and the rejection of invalid data.
- [ ] npm test passes inside the container.
- [ ] The workflow .github/workflows/ci.yml starts a PostgreSQL service, runs the migrations and the tests.
- [ ] The secrets TEST_DB_PASSWORD and TEST_JWT_SECRET are created in the repository settings and are not written in the workflow.
- [ ] A pull request shows the CI result.
- [ ] Branch protection requires the check before merging main (optional if the repository settings allow it).

**Technical Considerations:**

- node:test and supertest.
- GitHub Actions with a PostgreSQL 17 service container (guidelines section 13.2).
- Branch: feat/SST-S5-10-connectivity-tests-ci.

## 5. Definition of Done (DoD)

The Definition of Done establishes the minimum quality
requirements that every completed backlog item must satisfy.

- [ ] All acceptance criteria have been satisfied.
- [ ] The implementation follows the agreed coding standards.
- [ ] Input validation and error handling are implemented.
- [ ] Relevant automated tests have been created.
- [ ] All relevant tests pass successfully.
- [ ] No critical or unresolved defects remain.
- [ ] Code has been committed and pushed to GitHub.
- [ ] A Pull Request has been created when applicable.
- [ ] Another team member has reviewed the code.
- [ ] Required documentation has been updated.
- [ ] Changes have been integrated into the target branch.
- [ ] The corresponding GitHub Issue has been moved to Done.
- [ ] The Product Owner has accepted the completed functionality.

**Additional Project-Specific Requirements:**

- [ ] The issue has its own branch named after the issue and was merged through a pull request.
- [ ] The pull request shows the CI checks (from SST-S5-10 onward).
- [ ] The feature works in the Docker Compose environment.

## 6. Sprint Schedule and Work Plan

Define the expected distribution of activities throughout
the sprint.

| Date / Period | Planned Activities | Responsible |
|---|---|---|
| 2026-12-14 | Sprint planning; technology decision, project structure, and environment variables (SST-S5-01, SST-S5-02, SST-S5-03) | Atuhaire Lucky Abigail |
| 2026-12-15 | Docker Compose with PostgreSQL; database connection (SST-S5-04, SST-S5-05) | Atuhaire Lucky Abigail |
| 2026-12-16 | Database schema with migrations (SST-S5-06) | Atuhaire Lucky Abigail |
| 2026-12-17 | Relationships, constraints, and seed data (SST-S5-07, SST-S5-08) | Atuhaire Lucky Abigail |
| 2026-12-18 | Initial API structure; tests and CI (SST-S5-09, SST-S5-10); sprint review and retrospective | Atuhaire Lucky Abigail |

**Sprint Events:**

| Event | Planned Date | Participants |
|---|---|---|
| Sprint Planning | 2026-12-13 | Atuhaire Lucky Abigail |
| Daily Scrum | Daily self check-in on the GitHub Project board (individual project) | Atuhaire Lucky Abigail |
| Sprint Review | 2026-12-18 | Atuhaire Lucky Abigail and the instructor (reviewer) |
| Sprint Retrospective | 2026-12-18 | Atuhaire Lucky Abigail |

**Note:** The schedule represents the team's work plan.
Adjustments may be made during the sprint when necessary,
without losing focus on the Sprint Goal.

## 7. Risks and Mitigation Strategies

Identify potential risks that could affect the team's ability
to achieve the Sprint Goal.

| ID | Risk Description | Impact | Probability | Mitigation Strategy |
|---|---|---|---|---|
| RISK-001 | The project is behind the planned schedule and the code phase has just started | High | High | Use a small scope (Node.js, Express, PostgreSQL), work in small issues, and prepare the code in advance |
| RISK-002 | Docker Desktop does not run correctly on Windows | High | Medium | Install Docker Desktop with WSL 2 first and test it with the first container before starting the other issues |
| RISK-003 | Errors in the migrations because of the large number of tables (25) | Medium | Medium | Create the migrations in dependency order and roll them back and forward to check them |
| RISK-004 | The CI workflow fails because the repository secrets are missing | Medium | Medium | Create TEST_DB_PASSWORD and TEST_JWT_SECRET in the repository settings before the first pull request |

**Risk Assessment Guidelines:**

- **Impact:** The potential consequences of the risk.
- **Probability:** The likelihood of the risk occurring.
- **Mitigation:** Actions to reduce or manage the risk.

Consider technical, organizational, and time-related risks,
including external dependencies and knowledge gaps.

## 8. Dependencies and Constraints

Document anything that the team depends on or that could
limit the execution of the sprint.

**Dependencies:**

- Docker Desktop and Node.js installed on the development laptop.
- The database diagram, which defines the tables.
- The project definition and the architecture decisions.
- GitHub Actions and repository secrets.

**Constraints:**

- Available development time: one working week (Monday to Friday).
- Team availability: one person.
- Technical scope: MongoDB, GraphQL, and Socket.IO are postponed to keep the scope realistic (decision recorded in ADR-001).
- Academic requirements: one branch per issue, pull requests, tests, and CI.

## 9. Team Agreements and Working Rules

Document the agreements established by the team during
the sprint planning meeting.

**Git and Version Control:**

- Follow the agreed Git branching strategy.
- Create a dedicated branch for each issue when applicable.
- Use descriptive and consistent commit messages.
- Submit Pull Requests for code integration.
- Require code review before merging when applicable.
- Avoid committing secrets, credentials, or environment files.

**GitHub Projects Management:**

- Keep all sprint-related issues updated.
- Assign a responsible team member to each issue.
- Update issue statuses as work progresses.
- Track progress using the agreed GitHub Projects views.
- Communicate blockers as soon as they are identified.

**Communication and Collaboration:**

- Communicate progress and technical blockers regularly.
- Ask for assistance when facing difficulties.
- Document important technical decisions.
- Coordinate changes that affect other team members.
- Inform the Scrum Master about significant impediments.

**Scope Management:**

- Do not introduce additional scope without discussion.
- Discuss new requirements with the Product Owner.
- Evaluate the impact of proposed changes.
- Update the backlog when new requirements are identified.

## 10. Sprint Planning Summary

Provide a consolidated summary of the sprint commitment.

| Metric | Value |
|---|---|
| Sprint Number | 5 |
| Sprint Duration | 5 working days (1 week, Monday to Friday) |
| Selected Backlog Items | 10 |
| Selected GitHub Issues | 10 (sub-issues #13 to #22 of the parent #12) |
| Total Story Points | 1440 |
| Estimated Working Hours | 24 |
| Team Members | 1 |
| Sprint Start Date | 2026-12-14 |
| Sprint End Date | 2026-12-18 |

**Sprint Commitment:**

The developer commits to delivering the backend foundation described in the ten issues: technology decision, project structure, environment variables, Docker Compose with PostgreSQL, database connection, schema, relationships and constraints, seed data, initial API, and automated tests with CI. These items start the code phase of the project.

## 11. Approval and Attendance

Record the participants involved in the sprint planning
meeting and their agreement with the established plan.

| Participant | Role | Approval / Confirmation | Date |
|---|---|---|---|
| Not assigned (individual project) | Product Owner | Not applicable | - |
| Atuhaire Lucky Abigail | Scrum Master and Developer | Confirmed | 2026-12-13 |

---

## Document Control

| Field | Description |
|---|---|
| Document Title | Sprint Planning Meeting Minutes |
| Document Code | ACT-SP-005 |
| Version | 1.0 |
| Project | SmartSchool Transit API |
| Organization | PrimeTek Africa - Codecamp Academy |
| Program | Advanced Full-Stack Software Development |
| Prepared By | Atuhaire Lucky Abigail (Scrum Master) |
| Last Updated | 2026-12-13 |
| Preparation Note | This document was prepared retroactively on 2026-12-13 from the project history. The task estimates and the effort points are reconstructed and must be confirmed by the author. |

**End of Document**
