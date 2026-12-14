# Sprint Review Meeting Minutes – Sprint 4

**Document Code:** ACT-SR-004  
**Project:** SmartSchool Transit API  
**Sprint:** Sprint 4 – System Modelling and Design (Part 3): UML Diagrams and Database Design  
**Review Date:** 2026-12-11  
**Sprint Start Date:** 2026-11-30  
**Sprint End Date:** 2026-12-11  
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

The instructor, Cristian Camilo Corte Ortiz, gave guidance during the class of 2026-12-11 (from the class transcript).

## 2. Sprint Goal Evaluation

**Original Sprint Goal:**

Complete the system modelling and design: finish the driver wireframes and produce the UML diagrams (use case, activity, sequence, state, robustness, class, components) and the database diagram, in the instructor's format.

**General Outcome:**

The goal was achieved: the driver wireframes and all the UML and database diagrams were completed in the instructor's formats.

**Sprint Performance Summary:**

- Planned Story Points: 2820
- Completed Story Points: 2820
- Incomplete Story Points: 0
- Number of Planned Backlog Items: 9
- Number of Completed Backlog Items: 9

**Sprint Goal Achievement:**

The complete design package is available: the system is described by wireframes, use cases, activity, sequence, state, and robustness diagrams, a class diagram, a database diagram, and a components diagram. The coding phase can start.

## 3. Sprint Backlog Review

Evaluate the status of every backlog item selected during
Sprint Planning.

| ID | Backlog Item | Status | Planned SP | Completed SP |
|---|---|---|---|---|
| SST-S4-01 | Driver wireframes W-15 to W-19 (completion of the wireframe set) | Done | 240 | 240 |
| SST-S4-02 | Activity diagrams (6) | Done | 300 | 300 |
| SST-S4-03 | Sequence diagrams (8) | Done | 420 | 420 |
| SST-S4-04 | Use case diagrams (10) | Done | 420 | 420 |
| SST-S4-05 | Database diagram | Done | 300 | 300 |
| SST-S4-06 | Class diagram | Done | 300 | 300 |
| SST-S4-07 | Robustness diagrams (8) | Done | 420 | 420 |
| SST-S4-08 | Components diagram | Done | 150 | 150 |
| SST-S4-09 | State diagrams (5) | Done | 270 | 270 |
|  | **Total** |  | **2820** | **2820** |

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

## 4. Product Increment Demonstration

Document the functionality, improvements, and technical
deliverables demonstrated during the Sprint Review.

| ID | Increment / Functionality | Description | Evidence |
|---|---|---|---|
| INC-001 | Wireframes (19) | Complete set of wireframes, including the driver screens | docs/resources/wireframes |
| INC-002 | Use case diagrams (10) | One diagram per module | docs/resources/umldiagrams |
| INC-003 | Activity diagrams (6) | Login, student registration, plan generation, plan approval, running a trip, handling an exception | docs/resources/umldiagrams |
| INC-004 | Sequence diagrams (8) | Boundary, control, and entity objects for the main operations | docs/resources/umldiagrams |
| INC-005 | State diagrams (5) | Including the trip lifecycle | docs/resources/umldiagrams |
| INC-006 | Robustness diagrams (8) | With error and confirmation messages | docs/resources/umldiagrams |
| INC-007 | Class diagram | Domain classes with simple data types | docs/resources/umldiagrams |
| INC-008 | Database diagram | All tables with simple data types and relationships | docs/resources/umldiagrams |
| INC-009 | Components diagram | Web application, API server, databases, and external services | docs/resources/umldiagrams |

**Demonstration Environment:**

- Application URL: Not applicable (the deliverables of this sprint are documents and diagrams)
- API Documentation: Not applicable
- Repository: https://github.com/laatuhaire/smartschool-transit
- Deployment Environment: Not applicable
- Demonstration Date: Not available (no formal demonstration meeting is recorded)

**Demonstration Notes:**

The diagrams are stored as editable draw.io files. Issues #3 to #11 are closed on the project board.

**Technical Evidence:**

- GitHub issues #3 to #11, closed on the project board.
- Folders docs/resources/wireframes and docs/resources/umldiagrams in the repository.

## 5. Acceptance Criteria Validation

Evaluate whether each selected backlog item satisfies its
previously established acceptance criteria.

| Backlog Item | Acceptance Criteria | Result | Observations |
|---|---|---|---|
| SST-S4-01 | Deliverable produced in the format of the instructor's example | Accepted | Checked by the developer against the instructor's examples; the instructor's formal confirmation is not recorded. |
| SST-S4-02 | Deliverable produced in the format of the instructor's example | Accepted | Checked by the developer against the instructor's examples; the instructor's formal confirmation is not recorded. |
| SST-S4-03 | Deliverable produced in the format of the instructor's example | Accepted | Checked by the developer against the instructor's examples; the instructor's formal confirmation is not recorded. |
| SST-S4-04 | Deliverable produced in the format of the instructor's example | Accepted | Checked by the developer against the instructor's examples; the instructor's formal confirmation is not recorded. |
| SST-S4-05 | Deliverable produced in the format of the instructor's example | Accepted | Checked by the developer against the instructor's examples; the instructor's formal confirmation is not recorded. |
| SST-S4-06 | Deliverable produced in the format of the instructor's example | Accepted | Checked by the developer against the instructor's examples; the instructor's formal confirmation is not recorded. |
| SST-S4-07 | Deliverable produced in the format of the instructor's example | Accepted | Checked by the developer against the instructor's examples; the instructor's formal confirmation is not recorded. |
| SST-S4-08 | Deliverable produced in the format of the instructor's example | Accepted | Checked by the developer against the instructor's examples; the instructor's formal confirmation is not recorded. |
| SST-S4-09 | Deliverable produced in the format of the instructor's example | Accepted | Checked by the developer against the instructor's examples; the instructor's formal confirmation is not recorded. |

**Validation Results:**

- **Accepted:** The functionality satisfies the agreed
  acceptance criteria and Definition of Done.
- **Pending:** The functionality requires additional work
  or verification.
- **Rejected:** The demonstrated functionality does not
  satisfy the agreed requirements.

**Product Owner Feedback:**

The instructor's guidance of 2026-12-11 is recorded in section 6.

**Note:** An item that does not meet the Definition of Done
cannot be considered a completed product increment, even
if some functionality was demonstrated.

## 6. Product Owner and Stakeholder Feedback

Document the feedback received during the Sprint Review.

**Positive Feedback:**

- The deliverables follow the instructor's formats.

**Observations and Recommendations:**

- The instructor indicated that the diagrams should have been finished two weeks earlier.
- He advised to create the management documents (sprint planning, review, and retrospective) before the code, and then the issues.
- He asked that every issue has its own branch named after the issue, with a pull request and checks, and that testing and CI run in GitHub Actions.
- He asked to run the database in a container from the beginning.

**New Requirements and Feature Requests:**

- Sprint management documents for every sprint in docs/management/records/sprints.
- Milestones, issues, and a GitHub Project with sprint and effort fields.

**Priority Assessment:**

Start the backend foundation immediately, with small issues and one branch each.

## 7. Pending Items and Unfinished Work

Identify all backlog items that were not completed during
the sprint and establish how they will be handled.

| ID | Pending Item | Reason | Proposed Action |
|---|---|---|---|
| PEND-001 | Backend development | Not started; the design phase used the whole sprint | Plan the backend foundation in Sprint 5 |
| PEND-002 | Sprint management documents and milestones | Created retroactively on 2026-12-13 | Review and publish in the repository |
| PEND-003 | Sprint and effort fields on the project board, and correct sprint numbers in the issue titles | Not applied from the beginning | Correct in Sprint 5 |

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
| PB-001 | Backend foundation (parent issue and ten sub-issues) | New Requirement | High | #12 to #22 |
| PB-002 | Docker Compose with PostgreSQL | New Requirement | High | SST-S5-04 |
| PB-003 | GitHub Actions workflow | New Requirement | High | SST-S5-10 |
| PB-004 | Branch and pull request conventions | Process | High | SST-S5-02 |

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
| DEC-001 | Use Node.js, Express, and PostgreSQL in Docker for the backend; postpone MongoDB, GraphQL, and Socket.IO | Atuhaire Lucky Abigail | 2026-12-14 |
| DEC-002 | Develop every issue in its own branch named after the issue | Atuhaire Lucky Abigail | 2026-12-14 |

**General Agreements:**

- The code phase starts on 2026-12-14.
- Pull requests with passing checks are required before merging.

## 10. Release and Delivery Assessment

Evaluate whether the delivered increment is ready for release
or requires additional work before deployment.

**Release Status:**

Not applicable. This sprint delivered documents and design artifacts, not a software release.

**Version:** Not applicable

**Release Notes:**

No software release. The deliverables are design artifacts.

**Deployment Information:**

- Deployment Environment: Not applicable
- Deployment URL: Not applicable
- Release Date: Not applicable
- Related Pull Requests: Not applicable (no code was integrated in this sprint)
- Known Issues: The sprint lasted two weeks instead of one, and the code phase is behind the schedule of the other projects.

**Release Decisions:**

No release decision was required in this sprint.

## 11. Sprint Review Summary

Provide a concise summary of the sprint results and the
decisions established during the meeting.

**Delivered Value:**

A complete and consistent design that allows the implementation to start without further modelling.

**Main Achievements:**

1. All wireframes and diagrams were completed in the instructor's formats.
2. The database design was simplified to common data types.
3. The technology decision for the backend was made.

**Outstanding Items:**

1. The backend has not started.
2. The sprint documents are created retroactively.

**Priority for the Next Sprint:**

Start the backend foundation: Docker, PostgreSQL, schema, seed data, API skeleton, tests, and CI.

**Product Owner Final Assessment:**

No final assessment by the instructor is recorded for this sprint.

---

## 12. Approval and Attendance Confirmation

Record the participants' confirmation of the meeting minutes.

| Participant | Role | Approval / Confirmation | Date |
|---|---|---|---|
| Not assigned (individual project) | Product Owner | Not applicable | - |
| Atuhaire Lucky Abigail | Scrum Master and Developer | Confirmed | 2026-12-13 |

---

## Document Control

| Field | Description |
|---|---|
| Document Title | Sprint Review Meeting Minutes |
| Document Code | ACT-SR-004 |
| Version | 1.0 |
| Project | SmartSchool Transit API |
| Organization | PrimeTek Africa - Codecamp Academy |
| Program | Advanced Full-Stack Software Development |
| Prepared By | Atuhaire Lucky Abigail (Scrum Master) |
| Last Updated | 2026-12-13 |
| Preparation Note | This document was prepared retroactively on 2026-12-13 from the project history. Estimates, effort points and reflections are reconstructed from the project record and must be confirmed and edited by the author. |

**End of Document**
