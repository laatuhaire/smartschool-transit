# Sprint Planning Meeting Minutes – Sprint 4

**Document Code:** ACT-SP-004  
**Project:** SmartSchool Transit API  
**Sprint:** Sprint 4 – Remaining Backend Functionality and System Development  
**Planning Date:** 2026-12-07  
**Sprint Start Date:** 2026-12-07  
**Sprint End Date:** 2026-12-11  
**Sprint Duration:** 5 working days (1 week, Monday to Friday)  
**Scrum Master:** Atuhaire Lucky Abigail  
**Product Owner:** Not assigned (individual project). Cristian Camilo Corte Ortiz acts as project reviewer.  
**Development Team:** Atuhaire Lucky Abigail (individual project)  
**Repository:** https://github.com/laatuhaire/smartschool-transit  
**GitHub Project:** https://github.com/users/laatuhaire/projects/2

---

## 1. Sprint Goal

**Sprint Goal:**

Implement the remaining backend functionality: authentication and authorization, the management APIs, the transport planning and route services, the trip lifecycle, the MongoDB services, validation and security, and the tests of everything implemented.

The sprint goal must be:
- Clear and understandable to all team members.
- Focused on a specific and achievable outcome.
- Aligned with the project's overall objectives.
- Realistic considering the sprint duration and team capacity.

**Expected Outcome:**

A secured API where users log in, the master data of a school can be managed, plans can be generated and approved, trips follow their lifecycle, and the implemented functionality is tested.

## 2. Selected Product Backlog Items

List the user stories, requirements, or backlog items selected
for this sprint.

| ID | User Story / Backlog Item | GitHub Issue | Priority | SP |
|---|---|---|---|---|
| SST-S4-01 | Implement user authentication and login | To be created | High | 120 |
| SST-S4-02 | Implement role-based authorization | To be created | High | 90 |
| SST-S4-03 | Implement user, school and driver management APIs | To be created | High | 150 |
| SST-S4-04 | Implement student, guardian and consent management APIs | To be created | High | 150 |
| SST-S4-05 | Implement vehicle and pickup-point management APIs | To be created | High | 120 |
| SST-S4-06 | Implement transport planning and route management services | To be created | High | 240 |
| SST-S4-07 | Implement trip, stop-event and incident management | To be created | High | 210 |
| SST-S4-08 | Implement MongoDB location-point and audit-entry services | To be created | High | 90 |
| SST-S4-09 | Implement API validation, error handling and security | To be created | High | 120 |
| SST-S4-10 | Add and run backend tests for the implemented functionality | To be created | High | 210 |
|  | **Total** |  |  | **1500** |

**Story Points Summary:**

- Total Story Points: 1500 (effort points, 1 point = 1 minute of estimated work, equal to 25 hours)
- Number of Selected Issues: 10
- Sprint Capacity: 1500 Story Points (one developer, five working days of about five hours)

**Important Considerations:**

- All selected items must belong to the Product Backlog.
- Each item must have a clear description and objective.
- Priorities must be agreed upon with the Product Owner. In this individual project the priority follows the project roadmap and the instructor's guidance.
- Story Points must represent relative effort and complexity.
- The team must consider its actual capacity before committing.
- Parent issue: "[SST-S4] Remaining Backend Functionality and System Development". The sub-issues are the items listed above, with the same identifiers in GitHub.
- These are planned activities; unfinished implementation is not reported as technically verified.

## 3. Task Breakdown and Assignments

Decompose the selected backlog items into smaller technical
or organizational tasks.

| ID | Task Description | Related Issue | Assignee | Estimate |
|---|---|---|---|---|
| TASK-001 | Implement user authentication and login | SST-S4-01 | Atuhaire Lucky Abigail | 2 h |
| TASK-002 | Implement role-based authorization | SST-S4-02 | Atuhaire Lucky Abigail | 1.5 h |
| TASK-003 | Implement user, school and driver management APIs | SST-S4-03 | Atuhaire Lucky Abigail | 2.5 h |
| TASK-004 | Implement student, guardian and consent management APIs | SST-S4-04 | Atuhaire Lucky Abigail | 2.5 h |
| TASK-005 | Implement vehicle and pickup-point management APIs | SST-S4-05 | Atuhaire Lucky Abigail | 2 h |
| TASK-006 | Implement transport planning and route management services | SST-S4-06 | Atuhaire Lucky Abigail | 4 h |
| TASK-007 | Implement trip, stop-event and incident management | SST-S4-07 | Atuhaire Lucky Abigail | 3.5 h |
| TASK-008 | Implement MongoDB location-point and audit-entry services | SST-S4-08 | Atuhaire Lucky Abigail | 1.5 h |
| TASK-009 | Implement API validation, error handling and security | SST-S4-09 | Atuhaire Lucky Abigail | 2 h |
| TASK-010 | Add and run backend tests for the implemented functionality | SST-S4-10 | Atuhaire Lucky Abigail | 3.5 h |
|  | **Total Estimated Effort** |  |  | **25 h** |

**Task Breakdown Guidelines:**

- Tasks must contribute to completing a selected backlog item.
- Each task must have a clear and actionable description.
- Assign a responsible team member to each task.
- Estimates should represent the expected working time.
- Avoid creating tasks that are too broad or difficult to track.
- Identify dependencies between tasks when applicable.

**Task Dependencies:** SST-S4-01 and SST-S4-02 come first; SST-S4-03 to SST-S4-05 depend on them; SST-S4-06 depends on SST-S4-03 to SST-S4-05; SST-S4-07 depends on SST-S4-06; SST-S4-08 depends on SST-S4-07; SST-S4-09 applies to all; SST-S4-10 depends on all.

**Note:** Story Points and estimated hours represent different
concepts. Story Points measure relative effort, complexity,
and uncertainty, while hours estimate working time.

## 4. Acceptance Criteria

Define the conditions that must be satisfied for each selected
user story or backlog item to be considered complete.

### SST-S4-01 – Implement user authentication and login

**Description:**

Implement the login with hashed passwords and JWT.

**Acceptance Criteria:**

- [ ] POST login returns a token for valid credentials.
- [ ] Invalid credentials return 401 with a generic message.
- [ ] Passwords are stored hashed with bcrypt and inactive accounts cannot log in.

**Technical Considerations:**

- bcrypt and JSON Web Tokens.
- Rate limit on the login endpoint.

### SST-S4-02 – Implement role-based authorization

**Description:**

Restrict every operation by role and by school.

**Acceptance Criteria:**

- [ ] The roles Administrator and Driver exist.
- [ ] A request without permission returns 403.
- [ ] A user can only access the data of his or her own school.

**Technical Considerations:**

- Authorization middleware and checks in the services.

### SST-S4-03 – Implement user, school and driver management APIs

**Description:**

Manage accounts, the school and its settings, and the driver profiles.

**Acceptance Criteria:**

- [ ] The administrator creates, edits, and deactivates accounts.
- [ ] The school settings (ride limit, buffer, time windows) can be read and updated with validation.
- [ ] A driver profile stores the licence and the verification status.

**Technical Considerations:**

- Users, schools, school settings, and drivers tables.

### SST-S4-04 – Implement student, guardian and consent management APIs

**Description:**

Manage students, several guardians per student, emergency contacts, authorized adults, absences, and consent.

**Acceptance Criteria:**

- [ ] A student can have several guardians and at least one emergency contact.
- [ ] The guardian consent can be registered and withdrawn.
- [ ] Student data is protected and access is audited.

**Technical Considerations:**

- Students, guardians, consents, emergency contacts, authorized adults, and absences tables.

### SST-S4-05 – Implement vehicle and pickup-point management APIs

**Description:**

Manage the vehicles and the pickup points with their business rules.

**Acceptance Criteria:**

- [ ] A vehicle needs a plate and seats greater than zero.
- [ ] A pickup point needs an active consent and must be inside the operating radius.
- [ ] Only one pickup point is active per student and the earlier ones are kept as history.

**Technical Considerations:**

- Vehicles and pickup points tables.

### SST-S4-06 – Implement transport planning and route management services

**Description:**

Implement the route planning described in the project definition (section 11.3).

**Acceptance Criteria:**

- [ ] The pre-check, the grouping, the vehicle assignment, the stop sequencing, and the ride-time validation (30 minutes per student, with the buffer) are implemented.
- [ ] The administrator can generate, review, adjust, and approve a plan.
- [ ] Approving a plan creates the Planned trips.

**Technical Considerations:**

- A simple algorithm first, with an engine that is a pure module with unit tests.

### SST-S4-07 – Implement trip, stop-event and incident management

**Description:**

Implement the trip lifecycle and the events recorded during a trip.

**Acceptance Criteria:**

- [ ] The lifecycle Planned, Ready, In Progress, Completed, and Cancelled follows the state diagram and rejects forbidden transitions.
- [ ] The safety check is required before a trip becomes Ready.
- [ ] The stop events (boarded, no-show, skipped, arrived, handover) and the incidents are recorded.

**Technical Considerations:**

- Trips, safety checks, stop events, incidents, and location reports tables.

### SST-S4-08 – Implement MongoDB location-point and audit-entry services

**Description:**

Store the location points and the audit entries in MongoDB.

**Acceptance Criteria:**

- [ ] The driver location points are stored with their device time.
- [ ] The last position of a trip can be queried.
- [ ] The audit entries of sensitive actions are stored.

**Technical Considerations:**

- Mongoose models for the two collections of the database diagram.

### SST-S4-09 – Implement API validation, error handling and security

**Description:**

Validate every input and handle errors in a uniform and safe way.

**Acceptance Criteria:**

- [ ] Invalid input returns 400 with the failing fields.
- [ ] Errors use one JSON format and hide internal details.
- [ ] helmet, CORS with explicit origins, a request size limit, and rate limiting are configured.

**Technical Considerations:**

- Security requirements of the project definition.

### SST-S4-10 – Add and run backend tests for the implemented functionality

**Description:**

Test the implemented modules and run the tests in CI.

**Acceptance Criteria:**

- [ ] Unit tests cover the planning engine and the lifecycle rules.
- [ ] Integration tests cover authentication, authorization, and the main endpoints.
- [ ] All the tests pass in GitHub Actions.

**Technical Considerations:**

- node:test and supertest.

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
| 2026-12-07 | Sprint planning; authentication and authorization (SST-S4-01, 02) | Atuhaire Lucky Abigail |
| 2026-12-08 | User, school, and driver APIs; student, guardian, and consent APIs (SST-S4-03, 04) | Atuhaire Lucky Abigail |
| 2026-12-09 | Vehicle and pickup-point APIs; transport planning (SST-S4-05, 06) | Atuhaire Lucky Abigail |
| 2026-12-10 | Trips, stop events, and incidents; MongoDB services (SST-S4-07, 08) | Atuhaire Lucky Abigail |
| 2026-12-11 | Validation, errors, and security; tests (SST-S4-09, 10); sprint review and retrospective | Atuhaire Lucky Abigail |

**Sprint Events:**

| Event | Planned Date | Participants |
|---|---|---|
| Sprint Planning | 2026-12-07 | Atuhaire Lucky Abigail |
| Daily Scrum | Daily self check-in on the GitHub Project board (individual project) | Atuhaire Lucky Abigail |
| Sprint Review | 2026-12-11 | Atuhaire Lucky Abigail and the instructor (reviewer) |
| Sprint Retrospective | 2026-12-11 | Atuhaire Lucky Abigail |

**Note:** The schedule represents the team's work plan.
Adjustments may be made during the sprint when necessary,
without losing focus on the Sprint Goal.

## 7. Risks and Mitigation Strategies

Identify potential risks that could affect the team's ability
to achieve the Sprint Goal.

| ID | Risk Description | Impact | Probability | Mitigation Strategy |
|---|---|---|---|---|
| RISK-001 | The sprint depends on the backend foundation of Sprint 3 | High | High | Finish the pending items of Sprint 3 first |
| RISK-002 | The planning algorithm is complex | High | Medium | Start with a simple algorithm in a pure module with unit tests, as the instructor recommended |
| RISK-003 | Security rules are missed in some endpoints | High | Medium | Test authorization and school isolation for every module |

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

- The backend foundation of Sprint 3.
- The business rules and the lifecycle of the project definition and the state diagrams.

**Constraints:**

- Available development time: one working week.
- Team availability: one person.
- The architecture of the project is not changed.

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
| Sprint Number | 4 |
| Sprint Duration | 5 working days (1 week, Monday to Friday) |
| Selected Backlog Items | 10 |
| Selected GitHub Issues | 10 sub-issues of the parent issue |
| Total Story Points | 1500 |
| Estimated Working Hours | 25 |
| Team Members | 1 |
| Sprint Start Date | 2026-12-07 |
| Sprint End Date | 2026-12-11 |

**Sprint Commitment:**

The developer commits to implementing the ten items of the remaining backend functionality, on top of the backend foundation.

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
| Document Code | ACT-SP-004 |
| Version | 1.0 |
| Project | SmartSchool Transit API |
| Organization | PrimeTek Africa - Codecamp Academy |
| Program | Advanced Full-Stack Software Development |
| Prepared By | Atuhaire Lucky Abigail (Scrum Master) |
| Last Updated | 2026-12-15 |
| Preparation Note | Catch-up documentation prepared on 2026-12-15, after three missed weeks, as part of following the software development methodology. The status values reflect the real state of the project at that date: items marked In Progress or Not Started are planned activities and are not reported as implemented or technically verified. Estimates, effort points and reflections are reconstructed and must be confirmed by the author. The document will be updated with the real results when the items are implemented. |

**End of Document**
