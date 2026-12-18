# Sprint Planning Meeting Minutes – Sprint 3

**Document Code:** ACT-SP-003  
**Project:** SmartSchool Transit API  
**Sprint:** Sprint 3 – Backend Development  
**Planning Date:** 2026-11-30  
**Sprint Start Date:** 2026-11-30  
**Sprint End Date:** 2026-12-04  
**Sprint Duration:** 5 working days (1 week, Monday to Friday)  
**Scrum Master:** Atuhaire Lucky Abigail  
**Product Owner:** Not assigned (individual project). Cristian Camilo Corte Ortiz acts as project reviewer.  
**Development Team:** Atuhaire Lucky Abigail (individual project)  
**Repository:** https://github.com/laatuhaire/smartschool-transit  
**GitHub Project:** https://github.com/users/laatuhaire/projects/2

---

## 1. Sprint Goal

**Sprint Goal:**

Start the backend development of the original architecture: a Node.js and Express API, PostgreSQL and MongoDB running in Docker, the database schema and relationships, an initial versioned API with a health endpoint, and automated tests with CI/CD.

The sprint goal must be:
- Clear and understandable to all team members.
- Focused on a specific and achievable outcome.
- Aligned with the project's overall objectives.
- Realistic considering the sprint duration and team capacity.

**Expected Outcome:**

A backend that starts with one command in Docker, connects to PostgreSQL and MongoDB, has the schema of the database diagram created by migrations, answers a health request, and runs its tests in GitHub Actions.

## 2. Selected Product Backlog Items

List the user stories, requirements, or backlog items selected
for this sprint.

| ID | User Story / Backlog Item | GitHub Issue | Priority | SP |
|---|---|---|---|---|
| SST-S3-01 | Select and document backend technology | Existing Sprint 3 issue | High | 90 |
| SST-S3-02 | Set up backend project structure | Existing Sprint 3 issue | High | 180 |
| SST-S3-03 | Configure environment variables | Existing Sprint 3 issue | High | 90 |
| SST-S3-04 | Initialize Docker environment | Existing Sprint 3 issue | High | 180 |
| SST-S3-05 | Configure PostgreSQL connection | Existing Sprint 3 issue | High | 90 |
| SST-S3-06 | Implement database schema and migrations | Existing Sprint 3 issue | High | 180 |
| SST-S3-07 | Implement database relationships and constraints | Existing Sprint 3 issue | High | 180 |
| SST-S3-08 | Create initial API and health endpoint | Existing Sprint 3 issue | High | 180 |
| SST-S3-09 | Add backend tests and GitHub Actions CI/CD | Existing Sprint 3 issue | High | 180 |
|  | **Total** |  |  | **1350** |

**Story Points Summary:**

- Total Story Points: 1350 (effort points, 1 point = 1 minute of estimated work, equal to 22.5 hours)
- Number of Selected Issues: 9
- Sprint Capacity: 1500 Story Points (one developer, five working days of about five hours)

**Important Considerations:**

- All selected items must belong to the Product Backlog.
- Each item must have a clear description and objective.
- Priorities must be agreed upon with the Product Owner. In this individual project the priority follows the project roadmap and the instructor's guidance.
- Story Points must represent relative effort and complexity.
- The team must consider its actual capacity before committing.
- Parent issue: "[SST-S3] Backend Development". The sub-issues are the items listed above, with the same identifiers in GitHub.
- These are planned activities; unfinished implementation is not reported as technically verified.

## 3. Task Breakdown and Assignments

Decompose the selected backlog items into smaller technical
or organizational tasks.

| ID | Task Description | Related Issue | Assignee | Estimate |
|---|---|---|---|---|
| TASK-001 | Select and document backend technology | SST-S3-01 | Atuhaire Lucky Abigail | 1.5 h |
| TASK-002 | Set up backend project structure | SST-S3-02 | Atuhaire Lucky Abigail | 3 h |
| TASK-003 | Configure environment variables | SST-S3-03 | Atuhaire Lucky Abigail | 1.5 h |
| TASK-004 | Initialize Docker environment | SST-S3-04 | Atuhaire Lucky Abigail | 3 h |
| TASK-005 | Configure PostgreSQL connection | SST-S3-05 | Atuhaire Lucky Abigail | 1.5 h |
| TASK-006 | Implement database schema and migrations | SST-S3-06 | Atuhaire Lucky Abigail | 3 h |
| TASK-007 | Implement database relationships and constraints | SST-S3-07 | Atuhaire Lucky Abigail | 3 h |
| TASK-008 | Create initial API and health endpoint | SST-S3-08 | Atuhaire Lucky Abigail | 3 h |
| TASK-009 | Add backend tests and GitHub Actions CI/CD | SST-S3-09 | Atuhaire Lucky Abigail | 3 h |
|  | **Total Estimated Effort** |  |  | **22.5 h** |

**Task Breakdown Guidelines:**

- Tasks must contribute to completing a selected backlog item.
- Each task must have a clear and actionable description.
- Assign a responsible team member to each task.
- Estimates should represent the expected working time.
- Avoid creating tasks that are too broad or difficult to track.
- Identify dependencies between tasks when applicable.

**Task Dependencies:** SST-S3-01 to SST-S3-03 prepare the technology, the structure, and the configuration; SST-S3-04 (Docker) and SST-S3-05 (connections) follow; SST-S3-06 depends on SST-S3-05; SST-S3-07 depends on SST-S3-06; SST-S3-08 depends on SST-S3-05; SST-S3-09 depends on the previous items.

**Note:** Story Points and estimated hours represent different
concepts. Story Points measure relative effort, complexity,
and uncertainty, while hours estimate working time.

## 4. Acceptance Criteria

Define the conditions that must be satisfied for each selected
user story or backlog item to be considered complete.

### SST-S3-01 – Select and document backend technology

**Description:**

Decide the backend technology of the original architecture and record it in writing, with the reasons.

**Acceptance Criteria:**

- [ ] The decision is recorded in architecture decision records: Node.js and Express with REST, GraphQL, and Socket.IO; PostgreSQL with Sequelize; MongoDB; Docker; GitHub Actions.
- [ ] The justification and the consequences are stated.
- [ ] The records are linked from the README.

**Technical Considerations:**

- Follow the course guidelines (section 7) and the project definition.
- The architecture of the project is not changed.

### SST-S3-02 – Set up backend project structure

**Description:**

Create the backend project with a layered structure and its package configuration.

**Acceptance Criteria:**

- [ ] The backend folder has routes, controllers, services, models, middleware, config, migrations, seeders, and tests.
- [ ] package.json defines the scripts to start, migrate, seed, and test.
- [ ] Dependencies install without errors and the lock file is committed.

**Technical Considerations:**

- Layered architecture: routes, controllers, services, models.
- Node.js and Express.

### SST-S3-03 – Configure environment variables

**Description:**

Move every configuration value to environment variables with a documented example file.

**Acceptance Criteria:**

- [ ] .env.example lists every variable with a safe placeholder.
- [ ] The real .env file is ignored by Git and no secret is committed.
- [ ] The application fails with a clear message when a required variable is missing.

**Technical Considerations:**

- Different values for development, test, and production.

### SST-S3-04 – Initialize Docker environment

**Description:**

Run the backend and the databases in containers so that the system behaves the same on Windows and on a Linux server.

**Acceptance Criteria:**

- [ ] docker-compose.yml defines the backend, PostgreSQL, and MongoDB services.
- [ ] The containers start with one command and their health checks pass.
- [ ] The data is stored in named volumes.

**Technical Considerations:**

- The instructor asked to run the databases in containers from the beginning.
- Docker Desktop with WSL 2 on Windows.

### SST-S3-05 – Configure PostgreSQL connection

**Description:**

Connect the backend to PostgreSQL through Sequelize and verify the MongoDB connection.

**Acceptance Criteria:**

- [ ] The Sequelize connection reads the environment variables.
- [ ] The connection to PostgreSQL is tested successfully.
- [ ] The connection to MongoDB is tested successfully.
- [ ] A connection failure is logged without printing the password.

**Technical Considerations:**

- Sequelize and pg; Mongoose for MongoDB.

### SST-S3-06 – Implement database schema and migrations

**Description:**

Create the PostgreSQL tables of the database diagram with Sequelize migrations.

**Acceptance Criteria:**

- [ ] One migration exists for each PostgreSQL table of the database diagram, in dependency order.
- [ ] The migrations run on an empty database and can be rolled back.
- [ ] The location points and the audit entries are not created in PostgreSQL: they are MongoDB collections.

**Technical Considerations:**

- Sequelize CLI.
- Foreign keys use ON DELETE RESTRICT to preserve history.

### SST-S3-07 – Implement database relationships and constraints

**Description:**

Define the relationships and the database constraints that enforce the business rules.

**Acceptance Criteria:**

- [ ] The foreign keys, unique keys, and relationships of the diagram are implemented.
- [ ] Check constraints reject invalid values (seats, coordinates, lifecycle states).
- [ ] One active pickup point per student is enforced.
- [ ] A test inserts invalid data and the database rejects it.

**Technical Considerations:**

- Business rules of the project definition.
- Constraints are added in a separate migration.

### SST-S3-08 – Create initial API and health endpoint

**Description:**

Create the versioned API skeleton with a health endpoint and centralized error handling.

**Acceptance Criteria:**

- [ ] The API is mounted under /api/v1.
- [ ] GET /api/v1/health reports the status of the API and of the databases.
- [ ] An unknown route returns a JSON 404 and an unexpected error returns a generic JSON 500.
- [ ] helmet, CORS, and a request size limit are configured.

**Technical Considerations:**

- Routes, controllers, and services.

### SST-S3-09 – Add backend tests and GitHub Actions CI/CD

**Description:**

Add automated tests and a continuous integration workflow that runs on every pull request.

**Acceptance Criteria:**

- [ ] Tests check the health endpoint, the 404 error, the connections, and the schema.
- [ ] The workflow starts PostgreSQL and MongoDB, runs the migrations, and runs the tests.
- [ ] The secrets are created in the repository settings and are not written in the workflow.
- [ ] A pull request shows the result of the checks.

**Technical Considerations:**

- node:test and supertest.
- GitHub Actions with service containers.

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
- [ ] The pull request shows the CI checks.

## 6. Sprint Schedule and Work Plan

Define the expected distribution of activities throughout
the sprint.

| Date / Period | Planned Activities | Responsible |
|---|---|---|
| 2026-11-30 | Sprint planning; technology, project structure, and environment variables (SST-S3-01, 02, 03) | Atuhaire Lucky Abigail |
| 2026-12-01 | Docker environment and database connections (SST-S3-04, 05) | Atuhaire Lucky Abigail |
| 2026-12-02 | Database schema and migrations (SST-S3-06) | Atuhaire Lucky Abigail |
| 2026-12-03 | Relationships, constraints, and initial API (SST-S3-07, 08) | Atuhaire Lucky Abigail |
| 2026-12-04 | Tests and CI/CD (SST-S3-09); sprint review and retrospective | Atuhaire Lucky Abigail |

**Sprint Events:**

| Event | Planned Date | Participants |
|---|---|---|
| Sprint Planning | 2026-11-30 | Atuhaire Lucky Abigail |
| Daily Scrum | Daily self check-in on the GitHub Project board (individual project) | Atuhaire Lucky Abigail |
| Sprint Review | 2026-12-04 | Atuhaire Lucky Abigail and the instructor (reviewer) |
| Sprint Retrospective | 2026-12-04 | Atuhaire Lucky Abigail |

**Note:** The schedule represents the team's work plan.
Adjustments may be made during the sprint when necessary,
without losing focus on the Sprint Goal.

## 7. Risks and Mitigation Strategies

Identify potential risks that could affect the team's ability
to achieve the Sprint Goal.

| ID | Risk Description | Impact | Probability | Mitigation Strategy |
|---|---|---|---|---|
| RISK-001 | Docker does not run correctly on Windows | High | Medium | Install Docker Desktop with WSL 2 and test the first container early |
| RISK-002 | Many tables create errors in the migrations | Medium | Medium | Create the migrations in dependency order and roll them back and forward |
| RISK-003 | Two databases increase the setup complexity | Medium | Medium | Verify each connection separately before using it |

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

- The database diagram, which defines the tables.
- Docker Desktop and Node.js on the development laptop.
- The project definition and the architecture decisions.

**Constraints:**

- Available development time: one working week.
- Team availability: one person.
- The architecture of the project is not changed.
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
| Sprint Number | 3 |
| Sprint Duration | 5 working days (1 week, Monday to Friday) |
| Selected Backlog Items | 9 |
| Selected GitHub Issues | 9 existing Sprint 3 issues |
| Total Story Points | 1350 |
| Estimated Working Hours | 22.5 |
| Team Members | 1 |
| Sprint Start Date | 2026-11-30 |
| Sprint End Date | 2026-12-04 |

**Sprint Commitment:**

The developer commits to starting the backend development with the nine items of the backend foundation, so that the project moves from design to code.

## 11. Approval and Attendance

Record the participants involved in the sprint planning
meeting and their agreement with the established plan.

| Participant | Role | Approval / Confirmation | Date |
|---|---|---|---|
| Not assigned (individual project) | Product Owner | Not applicable | - |
| Atuhaire Lucky Abigail | Scrum Master and Developer | Confirmed | 2026-12-15 |

---

## Document Control

| Field | Description |
|---|---|
| Document Title | Sprint Planning Meeting Minutes |
| Document Code | ACT-SP-003 |
| Version | 1.0 |
| Project | SmartSchool Transit API |
| Organization | PrimeTek Africa - Codecamp Academy |
| Program | Advanced Full-Stack Software Development |
| Prepared By | Atuhaire Lucky Abigail (Scrum Master) |
| Last Updated | 2026-12-15 |
| Preparation Note | Catch-up documentation prepared on 2026-12-15, after three missed weeks, as part of following the software development methodology. The status values reflect the real state of the project at that date: items marked In Progress or Not Started are planned activities and are not reported as implemented or technically verified. Estimates, effort points and reflections are reconstructed and must be confirmed by the author. The document will be updated with the real results when the items are implemented. |

**End of Document**
