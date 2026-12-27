# Sprint Planning Meeting Minutes – Sprint 5

**Document Code:** ACT-SP-005  
**Project:** SmartSchool Transit API  
**Sprint:** Sprint 5 – Route Planning Engine and Trip Lifecycle  
**Planning Date:** 2026-12-14  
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

Verify the route-planning engine and trip lifecycle already integrated through the earlier backend sprint, close confirmed business-rule and safety gaps, and record reliable regression/CI evidence for planning, capacity allocation, stop sequencing, plan approval, trip operation, incidents and reporting.

**Execution scope refinement (27 December 2026):** Existing route-planning and trip-lifecycle implementation was already merged. The eight Sprint 5 child issues therefore focused on verification and targeted gap closure rather than duplicating those modules. All changes were delivered through dedicated issue branches and pull requests.

The sprint goal must be:
- Clear and understandable to all team members.
- Focused on a specific and achievable outcome.
- Aligned with the project's overall objectives.
- Realistic considering the sprint duration and team capacity.

**Expected Outcome:**

A backend that generates a valid plan for the demonstration school (60 students and 3 minibuses), lets an administrator approve it, creates the trips, and records a trip from Ready to Completed with its exceptions.

## 2. Selected Product Backlog Items

List the user stories, requirements, or backlog items selected
for this sprint.

| ID | User Story / Backlog Item | GitHub Issue | Priority | SP |
|---|---|---|---|---|
| SST-S5-01-01 | Verify ride-limit pre-check and documented exceptions | #67 | High | 90 |
| SST-S5-01-02 | Verify deterministic student grouping | #68 | High | 150 |
| SST-S5-01-03 | Verify capacity-aware vehicle assignment | #69 | High | 150 |
| SST-S5-01-04 | Verify stop sequencing and ride-time validation | #70 | High | 210 |
| SST-S5-01-05 | Verify plan generation, approval and trip creation | #71 | High | 180 |
| SST-S5-01-06 | Verify trip lifecycle and safety checks | #72 | High | 300 |
| SST-S5-01-07 | Verify incident handling and reporting integration | #73 | Medium | 150 |
| SST-S5-01-08 | Verify planning and trip lifecycle tests and CI coverage | #74 | High | 180 |
|  | **Total** |  |  | **1410** |

**Story Points Summary:**

- Total Story Points: 1410 (effort points, 1 point = 1 minute of estimated work, equal to 23.5 hours)
- Number of Selected Issues: 8 sub-issues of the parent issue SST-S5-01 Route Planning Engine and Trip Lifecycle
- Sprint Capacity: 1500 Story Points (one developer, five working days of about five hours)

**Important Considerations:**

- All selected items must belong to the Product Backlog.
- Each item must have a clear description and objective.
- Priorities must be agreed upon with the Product Owner. In this individual project the priority follows the Capstone roadmap and the instructor's guidance.
- Story Points must represent relative effort and complexity.
- The team must consider its actual capacity before committing.
- Product Backlog items not selected for this sprint: the web dashboard, the iOS driver app, GraphQL, Socket.IO, MongoDB, and the deployment.

## 3. Task Breakdown and Assignments

Decompose the selected backlog items into smaller technical
or organizational tasks.

| ID | Task Description | Related Issue | Assignee | Estimate |
|---|---|---|---|---|
| TASK-001 | Write the pre-check module | SST-S5-01-01 | Atuhaire Lucky Abigail | 0.75 h |
| TASK-002 | Write its unit tests | SST-S5-01-01 | Atuhaire Lucky Abigail | 0.75 h |
| TASK-003 | Write the grouping module | SST-S5-01-02 | Atuhaire Lucky Abigail | 1.25 h |
| TASK-004 | Write its unit tests | SST-S5-01-02 | Atuhaire Lucky Abigail | 1.25 h |
| TASK-005 | Write the vehicle assignment module | SST-S5-01-03 | Atuhaire Lucky Abigail | 1.25 h |
| TASK-006 | Write its unit tests | SST-S5-01-03 | Atuhaire Lucky Abigail | 1.25 h |
| TASK-007 | Write the sequencing and ride-time module | SST-S5-01-04 | Atuhaire Lucky Abigail | 1.75 h |
| TASK-008 | Write its unit tests | SST-S5-01-04 | Atuhaire Lucky Abigail | 1.75 h |
| TASK-009 | Write the plan service and routes | SST-S5-01-05 | Atuhaire Lucky Abigail | 1.5 h |
| TASK-010 | Write the approval, versioning, and trip creation with a transaction | SST-S5-01-05 | Atuhaire Lucky Abigail | 1.5 h |
| TASK-011 | Write the trip service with the transition rules | SST-S5-01-06 | Atuhaire Lucky Abigail | 2.5 h |
| TASK-012 | Write the safety check, stop recording, arrival, completion, and cancellation routes | SST-S5-01-06 | Atuhaire Lucky Abigail | 2.5 h |
| TASK-013 | Write the exception recording and the incident handling | SST-S5-01-07 | Atuhaire Lucky Abigail | 1.25 h |
| TASK-014 | Write the ride-time and exceptions reports | SST-S5-01-07 | Atuhaire Lucky Abigail | 1.25 h |
| TASK-015 | Write the tests of the business rules | SST-S5-01-08 | Atuhaire Lucky Abigail | 1.5 h |
| TASK-016 | Measure the coverage and add the tests to the CI workflow | SST-S5-01-08 | Atuhaire Lucky Abigail | 1.5 h |
|  | **Total Estimated Effort** |  |  | **23.5 h** |

**Task Breakdown Guidelines:**

- Tasks must contribute to completing a selected backlog item.
- Each task must have a clear and actionable description.
- Assign a responsible team member to each task.
- Estimates should represent the expected working time.
- Avoid creating tasks that are too broad or difficult to track.
- Identify dependencies between tasks when applicable.

**Task Dependencies:** Issues 01 to 04 are the steps of the planning engine and are done in order. Issue 05 depends on issue 04. Issue 06 depends on issue 05 because trips are created by an approved plan. Issue 07 depends on issue 06. Issue 08 depends on all the previous issues.

**Note:** Story Points and estimated hours represent different
concepts. Story Points measure relative effort, complexity,
and uncertainty, while hours estimate working time.

## 4. Acceptance Criteria

Define the conditions that must be satisfied for each selected
user story or backlog item to be considered complete.

### SST-S5-01-01 – Implement the pre-check of students who cannot meet the ride limit

**Description:**

Before planning, list every student whose direct travel time to school already exceeds the limit.

**Acceptance Criteria:**

- [ ] The pre-check lists the students whose direct travel time exceeds the limit (AC-08).
- [ ] The plan never relaxes the limit on its own (BR-20).
- [ ] An administrator can record a documented exception for a named student, with a reason.
- [ ] The step is a pure module that is tested without a database (NFR-34).

**Technical Considerations:**

- FR-17. Travel time is a straight-line estimate with a documented speed.
- Branch: feat/SST-S5-01-01-ride-limit-precheck.

### SST-S5-01-02 – Implement the grouping step

**Description:**

Group the active students who live near one another.

**Acceptance Criteria:**

- [ ] Every active, non-absent student is in exactly one group (AC-06).
- [ ] No group is larger than the largest vehicle.
- [ ] The farthest ungrouped pickup point from the school is the seed of each group.
- [ ] The same input always gives the same groups.

**Technical Considerations:**

- FR-18 and BR-06. Absent students are excluded.
- Branch: feat/SST-S5-01-02-deterministic-student-grouping.

### SST-S5-01-03 – Implement the vehicle assignment step

**Description:**

Assign each group to an available vehicle without exceeding its seats.

**Acceptance Criteria:**

- [ ] No route has more students than the seats of its vehicle (AC-01).
- [ ] Largest groups are assigned first, each to the smallest vehicle with enough seats.
- [ ] A group that fits no vehicle is split.
- [ ] When there are more students than seats, the shortfall is listed with the reason "insufficient seats" and the plan is not marked valid (AC-02).

**Technical Considerations:**

- FR-19, BR-01, and BR-14.
- Branch: feat/SST-S5-01-03-capacity-aware-vehicle-assignment.

### SST-S5-01-04 – Implement the stop sequencing and the ride-time validation

**Description:**

Order the stops of each route and calculate the ride time of every student.

**Acceptance Criteria:**

- [ ] The morning route starts at the farthest stop and moves toward the school (AC-07).
- [ ] The planned ride time includes the planning buffer (AC-09).
- [ ] The positioning leg is not counted in any ride time (AC-10).
- [ ] A route that arrives outside the arrival window is flagged as a violation (AC-11).
- [ ] Students outside the limit are listed with the reason (AC-03).
- [ ] The same input gives the same plan (AC-05).

**Technical Considerations:**

- FR-20, FR-21, FR-22, BR-02, BR-03, and BR-17.
- Branch: feat/SST-S5-01-04-stop-sequencing-ride-time.

### SST-S5-01-05 – Implement plan generation, review, approval, and trip creation

**Description:**

Expose the planning engine through the API and let the administrator review and approve plans.

**Acceptance Criteria:**

- [ ] An administrator generates a draft plan with its routes.
- [ ] Moving a student to a full vehicle is rejected and the violation is shown (AC-12).
- [ ] An approved plan is read-only and a change creates a new version (AC-13).
- [ ] Approving a plan creates a Planned trip for each route on each school day of the period (AC-14).
- [ ] Saving a plan is atomic: a failure stores no partial plan (NFR-17).

**Technical Considerations:**

- FR-25, FR-26, BR-15, and NFR-17. Use a database transaction.
- Branch: feat/SST-S5-01-05-transactional-plan-approval.

### SST-S5-01-06 – Implement the trip lifecycle API

**Description:**

Implement the states and transitions of a trip with the safety check and the stop recording.

**Acceptance Criteria:**

- [ ] Only the permitted transitions work; Completed and Cancelled are end states (AC-30).
- [ ] A trip becomes Ready only with the driver declaration, the administrator confirmation, a valid licence, an active vehicle, and an inspection (AC-31).
- [ ] Only the assigned driver starts a Ready trip (AC-32).
- [ ] Each stop status is saved with the device time and the server receive time (AC-35).
- [ ] Recording arrival marks every boarded student as arrived (AC-36).
- [ ] A driver cannot complete a trip with an unaccounted student; an administrator can, with a reason (AC-37, AC-38).
- [ ] A Planned or Ready trip can be cancelled with a reason; a trip In Progress cannot (AC-39).

**Technical Considerations:**

- FR-28 to FR-36, BR-07, BR-08, and BR-09. The safety-critical commands are only in the REST API (BR-22).
- Branch: feat/SST-S5-01-06-trip-safety-and-handover.

### SST-S5-01-07 – Implement the exceptions and the reports API

**Description:**

Record the exceptional situations and provide the main reports.

**Acceptance Criteria:**

- [ ] A no-show is accepted only after the maximum waiting time (AC-43).
- [ ] A failed handover is recorded and the child stays on board (AC-42).
- [ ] An incident keeps the trip In Progress until the outcome is recorded (AC-46).
- [ ] The ride-time report lists the students over the limit with their average and longest ride (AC-40, AC-60).
- [ ] The exceptions report lists no-shows, failed handovers, and incidents (AC-62).

**Technical Considerations:**

- FR-37 to FR-42, FR-55, FR-56, and FR-58.
- Branch: feat/SST-S5-01-07-incident-audit-and-reporting.

### SST-S5-01-08 – Add tests for the planning engine and the trip lifecycle

**Description:**

Test every business rule of the planning engine and of the trip lifecycle.

**Acceptance Criteria:**

- [ ] Each business rule has at least one passing and one rejecting test (NFR-35).
- [ ] The line coverage of the planning engine and of the trip lifecycle service is at least 80 percent.
- [ ] The tests run in the CI workflow on every pull request.

**Technical Considerations:**

- node:test and supertest.
- Branch: docs/SST-S5-01-08-verification-and-ci-evidence.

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
- [ ] The feature works in the Docker Compose environment.

## 6. Sprint Schedule and Work Plan

Define the expected distribution of activities throughout
the sprint.

| Date / Period | Planned Activities | Responsible |
|---|---|---|
| 2026-12-14 | Sprint planning; pre-check and grouping (SST-S5-01-01, 02) | Atuhaire Lucky Abigail |
| 2026-12-15 | Vehicle assignment and stop sequencing (SST-S5-01-03, 04) | Atuhaire Lucky Abigail |
| 2026-12-16 | Plan generation, review, and approval (SST-S5-01-05) | Atuhaire Lucky Abigail |
| 2026-12-17 | Trip lifecycle API (SST-S5-01-06) | Atuhaire Lucky Abigail |
| 2026-12-18 | Exceptions and reports; tests (SST-S5-01-07, 08); sprint review and retrospective | Atuhaire Lucky Abigail |

**Sprint Events:**

| Event | Planned Date | Participants |
|---|---|---|
| Sprint Planning | 2026-12-14 | Atuhaire Lucky Abigail |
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
| RISK-001 | The planning algorithms take more time than planned | High | High | Use the simple algorithms of the project definition and keep the engine a pure, tested module |
| RISK-002 | The trip lifecycle rules are not enforced in every transition | High | Medium | Keep all the transitions in one service and test every forbidden transition |
| RISK-003 | The sprint depends on the master data API of Sprint 4 | High | Medium | Use the seed data of the demonstration school if the API is not complete |
| RISK-004 | Straight-line travel times are not realistic | Medium | Medium | Label every time as an estimate and keep a documented speed and planning buffer |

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

- The master data API of Sprint 4 (students, pickup points, vehicles, drivers, and school settings).
- The planning rules, the lifecycle, and the acceptance criteria of the project definition.
- The state diagrams and the sequence diagrams of the design package.

**Constraints:**

- Available development time: one working week (Monday to Friday).
- Team availability: one person.
- Travel times are straight-line estimates (OSRM is postponed, ADR-001).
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
| Selected Backlog Items | 8 |
| Selected GitHub Issues | 8 (sub-issues of the parent SST-S5-01 Route Planning Engine and Trip Lifecycle) |
| Total Story Points | 1410 |
| Estimated Working Hours | 23.5 |
| Team Members | 1 |
| Sprint Start Date | 2026-12-14 |
| Sprint End Date | 2026-12-18 |

**Sprint Commitment:**

The developer commits to delivering the planning engine, the plan approval, the trip lifecycle, the exceptions, and the main reports described in the eight issues, with tests. These items implement the core business rules of the project.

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
| Document Code | ACT-SP-005 |
| Version | 1.0 |
| Project | SmartSchool Transit API |
| Organization | PrimeTek Africa - Codecamp Academy |
| Program | Advanced Full-Stack Software Development |
| Prepared By | Atuhaire Lucky Abigail (Scrum Master) |
| Last Updated | 2026-12-15 |
| Preparation Note | This document was prepared retroactively on 2026-12-15 from the project history and the instructor's instructions. Estimates, effort points and reflections are reconstructed and must be confirmed by the author. |

**End of Document**


## Execution result — 27 December 2026
- All eight child issues (#67–#74) are closed and registered as native children of #65.
- Each child has a dedicated issue-specific branch and merged PR: #97, #98, #99, #100, #101, #103, #104 and #106.
- Backend and frontend GitHub Actions checks passed on the respective delivery PRs.
- Issue #70 corrected AM/PM stop sequencing, made planning buffer/dwell settings affect estimates, exposed arrival-window violations and rejected invalid coordinates/settings.
- The final evidence report is docs/testing/sprint-5-verification-and-ci-evidence.md.
- Known limitations remain explicit: estimates are straight-line calculations; administrator exception records are not persisted; no browser E2E or physical-device GPS certification is claimed; no map/road-routing provider or electronic sobriety/vehicle inspection is implemented.
