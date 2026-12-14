# Sprint Review Meeting Minutes – Sprint 1

**Document Code:** ACT-SR-001  
**Project:** SmartSchool Transit API  
**Sprint:** Sprint 1 – Project Definition  
**Review Date:** 2026-11-13  
**Sprint Start Date:** 2026-11-09  
**Sprint End Date:** 2026-11-13  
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

The instructor, Cristian Camilo Corte Ortiz, reviewed the Project Definition Document and gave written feedback (see section 6). No other stakeholders took part.

## 2. Sprint Goal Evaluation

**Original Sprint Goal:**

Write the Project Definition Document of SmartSchool Transit API, a school transport management and route-planning system for schools in Uganda, covering the 15 sections required by the Capstone Technical Guidelines, so that the scope, requirements, and business rules of the project are clear before the design and implementation phases begin.

**General Outcome:**

The Project Definition Document was completed and submitted for the instructor's review. The sprint goal was achieved.

**Sprint Performance Summary:**

- Planned Story Points: 1500
- Completed Story Points: 1500
- Incomplete Story Points: 0
- Number of Planned Backlog Items: 1
- Number of Completed Backlog Items: 1

**Sprint Goal Achievement:**

The delivered document contains the 15 required sections. The instructor recommended approving it subject to seven improvements. The document is the base of the system modelling phase.

## 3. Sprint Backlog Review

Evaluate the status of every backlog item selected during
Sprint Planning.

| ID | Backlog Item | Status | Planned SP | Completed SP |
|---|---|---|---|---|
| SST-S1-01 | Project definition document | Done | 1500 | 1500 |
|  | **Total** |  | **1500** | **1500** |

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
| INC-001 | Project Definition Document | Document with the 15 sections required by the guidelines, from the problem statement to the acceptance criteria | GitHub issue #1 (closed) and the document in docs/project_definition |

**Demonstration Environment:**

- Application URL: Not applicable (the deliverables of this sprint are documents and diagrams)
- API Documentation: Not applicable
- Repository: https://github.com/laatuhaire/smartschool-transit
- Deployment Environment: Not applicable
- Demonstration Date: Not available (no formal demonstration meeting is recorded)

**Demonstration Notes:**

The document was submitted to the instructor for review. The instructor's written feedback was received on 2026-11-12.

**Technical Evidence:**

- GitHub issue #1, closed on the project board.
- The Project Definition Document in docs/project_definition.
- The instructor's written feedback message.

## 5. Acceptance Criteria Validation

Evaluate whether each selected backlog item satisfies its
previously established acceptance criteria.

| Backlog Item | Acceptance Criteria | Result | Observations |
|---|---|---|---|
| SST-S1-01 | The 15 sections are present; the problem and users are identified; requirements are verifiable; scope and limitations are stated | Accepted | The instructor recommended approving the document subject to seven improvements, including more measurable non-functional requirements. |

**Validation Results:**

- **Accepted:** The functionality satisfies the agreed
  acceptance criteria and Definition of Done.
- **Pending:** The functionality requires additional work
  or verification.
- **Rejected:** The demonstrated functionality does not
  satisfy the agreed requirements.

**Product Owner Feedback:**

The instructor reviewed the document, congratulated the work, and recommended approving it subject to the improvements listed in section 6. His observations are recorded below.

**Note:** An item that does not meet the Definition of Done
cannot be considered a completed product increment, even
if some functionality was demonstrated.

## 6. Product Owner and Stakeholder Feedback

Document the feedback received during the Sprint Review.

**Positive Feedback:**

- The project identifies a real-world problem and defines its scope.
- The main functionalities, business rules, and user stories are established.
- The document considers vehicle capacity, driver availability, student assignments, and the limitations of route planning.

**Observations and Recommendations:**

- Clarify route planning: explain how students are grouped and how the pickup order is determined, start with a simple algorithm, and let the administrator review and adjust the route.
- Define the 30-minute journey target: the whole trip or the time each student spends inside the vehicle, with its business rule.
- Review parent and guardian access: decide whether it belongs to the first version; the instructor recommends focusing first on the administrator and driver workflows.
- Define the trip lifecycle: its states (for example Planned, Ready, In Progress, Completed, Cancelled), who changes them, and under which conditions.
- Consider exceptional situations: absent student, driver cannot find a student, incorrect pickup registration.
- Pay attention to the database design: several guardians per student, vehicles in many trips, historical trip information, protection of sensitive data.
- Improve the requirements and user stories: measurable non-functional requirements, and user stories with priorities, acceptance criteria, and links to functional requirements.

**New Requirements and Feature Requests:**

- The next documentation to produce: use case diagrams and specifications, domain model, activity diagrams, state diagrams, entity-relationship diagram, database design, and system architecture.
- The first version should be reliable and solve the main problem correctly, without every possible feature.

**Priority Assessment:**

Apply the seven observations first, then start the wireframes and the UML diagrams.

## 7. Pending Items and Unfinished Work

Identify all backlog items that were not completed during
the sprint and establish how they will be handled.

| ID | Pending Item | Reason | Proposed Action |
|---|---|---|---|
| PEND-001 | Apply the instructor's seven observations to the project definition | The feedback was received at the end of the sprint | Move to the Product Backlog and plan it in Sprint 2 (SST-S2-01) |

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
| PB-001 | Apply the instructor's feedback to the project definition | Modification | High | New issue (SST-S2-01) |
| PB-002 | Wireframes of the system | New Requirement | High | #2 |
| PB-003 | UML diagrams and database design | New Requirement | High | #4 to #11 |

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
| DEC-001 | Apply the seven observations to the definition in Sprint 2 | Atuhaire Lucky Abigail | 2026-11-17 |
| DEC-002 | Start the system modelling phase, beginning with the wireframes, in Sprint 2 | Atuhaire Lucky Abigail | 2026-11-16 |

**General Agreements:**

- The pending observations are the first priority of Sprint 2.
- The design deliverables follow the instructor's examples.

## 10. Release and Delivery Assessment

Evaluate whether the delivered increment is ready for release
or requires additional work before deployment.

**Release Status:**

Not applicable. This sprint delivered documents and design artifacts, not a software release.

**Version:** Not applicable

**Release Notes:**

No software release. The deliverable is the Project Definition Document.

**Deployment Information:**

- Deployment Environment: Not applicable
- Deployment URL: Not applicable
- Release Date: Not applicable
- Related Pull Requests: Not applicable (no code was integrated in this sprint)
- Known Issues: The definition does not yet include the improvements requested by the instructor.

**Release Decisions:**

No release decision was required in this sprint.

## 11. Sprint Review Summary

Provide a concise summary of the sprint results and the
decisions established during the meeting.

**Delivered Value:**

A complete project definition that makes the problem, the users, the requirements, the business rules, and the scope explicit.

**Main Achievements:**

1. The Project Definition Document was completed with all 15 sections.
2. The instructor's feedback was received and recorded.
3. The project scope and its limitations were defined.

**Outstanding Items:**

1. Apply the instructor's seven observations.
2. Collect real field data about school transport.

**Priority for the Next Sprint:**

Apply the observations to the definition and start the wireframes.

**Product Owner Final Assessment:**

The instructor assessed that the project is on the right track and that the definition is a good starting point.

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
| Document Code | ACT-SR-001 |
| Version | 1.0 |
| Project | SmartSchool Transit API |
| Organization | PrimeTek Africa - Codecamp Academy |
| Program | Advanced Full-Stack Software Development |
| Prepared By | Atuhaire Lucky Abigail (Scrum Master) |
| Last Updated | 2026-12-13 |
| Preparation Note | This document was prepared retroactively on 2026-12-13 from the project history. Estimates, effort points and reflections are reconstructed from the project record and must be confirmed and edited by the author. |

**End of Document**
