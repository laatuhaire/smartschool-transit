# Sprint Review Meeting Minutes – Sprint 3

**Document Code:** ACT-SR-003  
**Project:** SmartSchool Transit API  
**Sprint:** Sprint 3 – Backend Development  
**Review Date:** 2026-12-15  
**Sprint Start Date:** 2026-11-30  
**Sprint End Date:** 2026-12-04  
**Scrum Master:** Atuhaire Lucky Abigail  
**Product Owner:** Not assigned (individual project). Cristian Camilo Corte Ortiz acts as project reviewer.  
**Repository:** https://github.com/laatuhaire/smartschool-transit  
**GitHub Project:** https://github.com/users/laatuhaire/projects/2

---

## 1. Participants

Record the participants who attended the Sprint Review.

| Name | Role | Attendance |
|---|---|---|
| Not assigned (individual project) | Product Owner | Not applicable |
| Atuhaire Lucky Abigail | Scrum Master and Developer | Remote (document prepared individually) |

**Additional Stakeholders:**

No additional stakeholders are recorded for this sprint.

## 2. Sprint Goal Evaluation

**Original Sprint Goal:**

Start the backend development of the original architecture: a Node.js and Express API, PostgreSQL and MongoDB running in Docker, the database schema and relationships, an initial versioned API with a health endpoint, and automated tests with CI/CD.

**General Outcome:**

The goal is partially achieved as of 2026-12-15: the backend foundation is in progress. Five of the nine items are reported as done by the developer; the others are in progress.

**Sprint Performance Summary:**

- Planned Story Points: 1350
- Completed Story Points: 720
- Incomplete Story Points: 630
- Number of Planned Backlog Items: 9
- Number of Completed Backlog Items: 5

**Sprint Goal Achievement:**

The Node.js and Express project, the environment configuration, the Docker environment with PostgreSQL and MongoDB, the database connections, and the initial API with the health endpoint are reported as done. Some migrations, the constraints, the tests, and CI/CD are still in progress. The status is reported by the developer and is not independently verified.

## 3. Sprint Backlog Review

Evaluate the status of every backlog item selected during
Sprint Planning.

| ID | Backlog Item | Status | Planned SP | Completed SP |
|---|---|---|---|---|
| SST-S3-01 | Select and document backend technology | In Progress | 90 | 0 |
| SST-S3-02 | Set up backend project structure | Done | 180 | 180 |
| SST-S3-03 | Configure environment variables | Done | 90 | 90 |
| SST-S3-04 | Initialize Docker environment | Done | 180 | 180 |
| SST-S3-05 | Configure PostgreSQL connection | Done | 90 | 90 |
| SST-S3-06 | Implement database schema and migrations | In Progress | 180 | 0 |
| SST-S3-07 | Implement database relationships and constraints | In Progress | 180 | 0 |
| SST-S3-08 | Create initial API and health endpoint | Done | 180 | 180 |
| SST-S3-09 | Add backend tests and GitHub Actions CI/CD | In Progress | 180 | 0 |
|  | **Total** |  | **1350** | **720** |

**Status Definitions:**

- **Done:** The item satisfies its acceptance criteria and
  the Definition of Done.
- **In Progress:** Implementation has started, but the item
  does not satisfy all completion requirements.
- **Not Started:** Implementation has not started.
- **Blocked:** Work cannot continue due to an identified
  impediment or dependency.

**Important Considerations:**

- Only completed backlog items should count as completed
  Story Points.
- Partially implemented items must not be presented as
  completed increments.
- Incomplete items must return to the Product Backlog for
  prioritization and future consideration.
- The Product Owner is responsible for reviewing and
  accepting the delivered functionality.

- Status reported by the developer on 2026-12-15. Only items that satisfy their acceptance criteria are counted as completed.

## 4. Product Increment Demonstration

Document the functionality, improvements, and technical
deliverables demonstrated during the Sprint Review.

| ID | Increment / Functionality | Description | Evidence |
|---|---|---|---|
| INC-001 | Backend project and configuration | Node.js and Express project with the layered structure and the environment variables | Backend folder of the repository (reported) |
| INC-002 | Docker environment and database connections | Docker Compose with the backend, PostgreSQL, and MongoDB; containers healthy; both connections tested | docker-compose.yml and container status (reported) |
| INC-003 | Initial API and health endpoint | Versioned API with a health endpoint | Backend source code (reported) |

**Demonstration Environment:**

- Application URL: http://localhost (development)
- API Documentation: Not available yet
- Repository: https://github.com/laatuhaire/smartschool-transit
- Deployment Environment: Development (Docker Compose on the developer's laptop)
- Demonstration Date: Not available (no formal demonstration meeting is recorded)

**Demonstration Notes:**

The increments are reported by the developer and are not independently verified. No formal demonstration meeting is recorded. The Sequelize CLI is configured and the migrations are generated; the roles migration was executed successfully.

**Technical Evidence:**

- The Sprint 3 milestone and the backend issues on GitHub.
- The backend folder, docker-compose.yml, and the migrations in the repository.
- Output of the container health checks and of the connection tests (to be attached).

## 5. Acceptance Criteria Validation

Evaluate whether each selected backlog item satisfies its
previously established acceptance criteria.

| Backlog Item | Acceptance Criteria | Result | Observations |
|---|---|---|---|
| SST-S3-01 | Select and document backend technology | Pending | In progress; the acceptance criteria are not yet satisfied. |
| SST-S3-02 | Set up backend project structure | Accepted | Reported as done by the developer; the instructor's formal confirmation is not recorded. |
| SST-S3-03 | Configure environment variables | Accepted | Reported as done by the developer; the instructor's formal confirmation is not recorded. |
| SST-S3-04 | Initialize Docker environment | Accepted | Reported as done by the developer; the instructor's formal confirmation is not recorded. |
| SST-S3-05 | Configure PostgreSQL connection | Accepted | Reported as done by the developer; the instructor's formal confirmation is not recorded. |
| SST-S3-06 | Implement database schema and migrations | Pending | In progress; the acceptance criteria are not yet satisfied. |
| SST-S3-07 | Implement database relationships and constraints | Pending | In progress; the acceptance criteria are not yet satisfied. |
| SST-S3-08 | Create initial API and health endpoint | Accepted | Reported as done by the developer; the instructor's formal confirmation is not recorded. |
| SST-S3-09 | Add backend tests and GitHub Actions CI/CD | Pending | In progress; the acceptance criteria are not yet satisfied. |

**Validation Results:**

- **Accepted:** The functionality satisfies the agreed
  acceptance criteria and Definition of Done.
- **Pending:** The functionality requires additional work
  or verification.
- **Rejected:** The demonstrated functionality does not
  satisfy the agreed requirements.

**Product Owner Feedback:**

No written feedback from the instructor is recorded for this sprint, apart from the guidance in section 6.

**Note:** An item that does not meet the Definition of Done
cannot be considered a completed product increment, even
if some functionality was demonstrated.

## 6. Product Owner and Stakeholder Feedback

Document the feedback received during the Sprint Review.

**Positive Feedback:**

- The instructor recognized the need to follow the software development methodology and to complete the sprint documents.

**Observations and Recommendations:**

- Every issue must have its own branch named after the issue, with a pull request and checks.
- Tests and continuous integration must run in GitHub Actions.
- The databases must run in containers from the beginning.
- The sprint documents (planning, review, and retrospective) are mandatory for every sprint.

**New Requirements and Feature Requests:**

- None recorded.

**Priority Assessment:**

Finish the remaining migrations, the constraints, the tests, and the CI/CD, one issue and one branch at a time.

## 7. Pending Items and Unfinished Work

Identify all backlog items that were not completed during
the sprint and establish how they will be handled.

| ID | Pending Item | Reason | Proposed Action |
|---|---|---|---|
| PEND-001 | Select and document backend technology | The technology is selected; the written decision record is pending | Complete in Sprint 3 (SST-S3-01) |
| PEND-002 | Implement database schema and migrations | The migrations are generated and the roles migration is executed; the remaining migrations are pending | Complete in Sprint 3 (SST-S3-06) |
| PEND-003 | Implement database relationships and constraints | Pending | Complete in Sprint 3 (SST-S3-07) |
| PEND-004 | Add backend tests and GitHub Actions CI/CD | Pending | Complete in Sprint 3 (SST-S3-09) |

**Pending Work Guidelines:**

- Incomplete items must not automatically carry over to
  the next sprint.
- The Product Owner must reassess their priority.
- Remaining work must be estimated when necessary.
- Relevant GitHub Issues must be updated.
- Dependencies and blockers must be documented.

## 8. Product Backlog Updates

Document the changes to the Product Backlog resulting from
the Sprint Review.

| ID | Backlog Change | Type | Priority | GitHub Issue |
|---|---|---|---|---|
| PB-001 | Complete the Sprint 3 issues | Pending Work | High | SST-S3-01, 06, 07, 09 |
| PB-002 | Branch and pull request per issue | Process | High | Applies to every issue |

**Backlog Changes:**

- New user stories or requirements identified.
- Existing user stories modified or clarified.
- Priorities adjusted according to stakeholder feedback.
- Incomplete items returned for future prioritization.
- Technical debt or improvement opportunities identified.

**Note:** Sprint Review feedback may change the Product
Backlog. However, it does not automatically authorize
changes to an ongoing sprint.

## 9. Agreements and Decisions

Record the decisions established during the Sprint Review.

| ID | Agreement / Decision | Responsible | Expected Date |
|---|---|---|---|
| DEC-001 | Use PostgreSQL for the main data and MongoDB for the location points and the audit entries, as in the database diagram | Atuhaire Lucky Abigail | 2026-12-15 |
| DEC-002 | Develop each issue in its own branch and merge it through a pull request | Atuhaire Lucky Abigail | 2026-12-18 |
| DEC-003 | Run both databases in Docker | Atuhaire Lucky Abigail | 2026-12-15 |

**General Agreements:**

- The sprint documents are kept in docs/management/records/sprints.
- The status of each item is updated on the project board when it is merged.

## 10. Release and Delivery Assessment

Evaluate whether the delivered increment is ready for release
or requires additional work before deployment.

**Release Status:**

Not Ready. The backend foundation is in progress.

**Version:** Not applicable

**Release Notes:**

No release. The backend foundation is partly implemented.

**Deployment Information:**

- Deployment Environment: Not applicable
- Deployment URL: Not applicable
- Release Date: Not applicable
- Related Pull Requests: Not available (to be linked when the issues are merged)
- Known Issues: Some migrations, the constraints, the tests, and the CI/CD are pending.

**Release Decisions:**

No release decision was required in this sprint.

## 11. Sprint Review Summary

Provide a concise summary of the sprint results and the
decisions established during the meeting.

**Delivered Value:**

The foundation of the backend: structure, configuration, containers, database connections, and the initial API.

**Main Achievements:**

1. The backend project, the Docker environment, and the connections to both databases are reported as working.
2. The initial API and the health endpoint were created.
3. The Sprint 3 milestone and the backend issues were created on GitHub.

**Outstanding Items:**

1. The written technology decision.
2. The remaining migrations and the constraints.
3. The tests and the CI/CD.

**Priority for the Next Sprint:**

Authentication, authorization, and the management APIs (Sprint 4).

**Product Owner Final Assessment:**

No final assessment by the instructor is recorded for this sprint.

---

## 12. Approval and Attendance Confirmation

Record the participants' confirmation of the meeting minutes.

| Participant | Role | Approval / Confirmation | Date |
|---|---|---|---|
| Not assigned (individual project) | Product Owner | Not applicable | - |
| Atuhaire Lucky Abigail | Scrum Master and Developer | Confirmed | 2026-12-15 |

---

## Document Control

| Field | Description |
|---|---|
| Document Title | Sprint Review Meeting Minutes |
| Document Code | ACT-SR-003 |
| Version | 1.0 |
| Project | SmartSchool Transit API |
| Organization | PrimeTek Africa - Codecamp Academy |
| Program | Advanced Full-Stack Software Development |
| Prepared By | Atuhaire Lucky Abigail (Scrum Master) |
| Last Updated | 2026-12-15 |
| Preparation Note | Catch-up documentation prepared on 2026-12-15, after three missed weeks, as part of following the software development methodology. The status values reflect the real state of the project at that date: items marked In Progress or Not Started are planned activities and are not reported as implemented or technically verified. Estimates, effort points and reflections are reconstructed and must be confirmed by the author. The document will be updated with the real results when the items are implemented. |

**End of Document**
