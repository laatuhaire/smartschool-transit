# Sprint Review Meeting Minutes – Sprint 2

**Document Code:** ACT-SR-002  
**Project:** SmartSchool Transit API  
**Sprint:** Sprint 2 – System Modelling and Design  
**Review Date:** 2026-11-27  
**Sprint Start Date:** 2026-11-16  
**Sprint End Date:** 2026-11-27  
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

Complete the system modelling and design of SmartSchool Transit API: apply the instructor's feedback to the Project Definition Document, design the 19 wireframes of the system, and produce the UML diagrams and the database diagram, in the instructor's formats.

**General Outcome:**

The goal was achieved: the definition was improved and the complete design package (wireframes, UML diagrams, and database diagram) was produced in the instructor's formats.

**Sprint Performance Summary:**

- Planned Story Points: 2940
- Completed Story Points: 2940
- Incomplete Story Points: 0
- Number of Planned Backlog Items: 10
- Number of Completed Backlog Items: 10

**Sprint Goal Achievement:**

The Project Definition Document addresses the instructor's observations, and the design package is stored in the repository. The backend development can start from it.

## 3. Sprint Backlog Review

Evaluate the status of every backlog item selected during
Sprint Planning.

| ID | Backlog Item | Status | Planned SP | Completed SP |
|---|---|---|---|---|
| SST-S2-01 | Apply the instructor's feedback to the Project Definition Document | Done | 540 | 540 |
| SST-S2-02 | Wireframes of the whole system (19 wireframes: administrator and driver) | Done | 900 | 900 |
| SST-S2-03 | Use case diagrams (10) | Done | 240 | 240 |
| SST-S2-04 | Activity diagrams (6) | Done | 180 | 180 |
| SST-S2-05 | Sequence diagrams (8) | Done | 240 | 240 |
| SST-S2-06 | State diagrams (5) | Done | 150 | 150 |
| SST-S2-07 | Robustness diagrams (8) | Done | 240 | 240 |
| SST-S2-08 | Class diagram | Done | 180 | 180 |
| SST-S2-09 | Database diagram | Done | 180 | 180 |
| SST-S2-10 | Components diagram | Done | 90 | 90 |
|  | **Total** |  | **2940** | **2940** |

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
| INC-001 | Improved Project Definition Document | Definition updated with the route planning approach, the 30-minute rule, the trip lifecycle, the exceptional situations, the data relationships, and measurable requirements | docs/project_definition |
| INC-002 | Wireframes (19) | Sign in, dashboard, live map, accounts, students, pickup points, fleet, settings, planning, trips, incidents, reports, and driver screens | docs/resources/wireframes |
| INC-003 | Use case diagrams (10) | One diagram per module | docs/resources/umldiagrams |
| INC-004 | Activity diagrams (6) | Login, student registration, plan generation, plan approval, running a trip, handling an exception | docs/resources/umldiagrams |
| INC-005 | Sequence diagrams (8) | Boundary, control, and entity objects for the main operations | docs/resources/umldiagrams |
| INC-006 | State diagrams (5) | Including the trip lifecycle | docs/resources/umldiagrams |
| INC-007 | Robustness diagrams (8) | With error and confirmation messages | docs/resources/umldiagrams |
| INC-008 | Class diagram | Domain classes with attributes, methods, and multiplicities | docs/resources/umldiagrams |
| INC-009 | Database diagram | All tables with keys and relationships; location points and audit entries as MongoDB collections | docs/resources/umldiagrams |
| INC-010 | Components diagram | Clients, API server, databases, and external services | docs/resources/umldiagrams |

**Demonstration Environment:**

- Application URL: Not applicable (the deliverables of this sprint are documents and diagrams)
- API Documentation: Not applicable
- Repository: https://github.com/laatuhaire/smartschool-transit
- Deployment Environment: Not applicable
- Demonstration Date: Not available (no formal demonstration meeting is recorded)

**Demonstration Notes:**

The deliverables are stored as editable draw.io files and as documents in the repository.

**Technical Evidence:**

- GitHub issues #2 to #11, Done on the project board.
- Folders docs/project_definition, docs/resources/wireframes, and docs/resources/umldiagrams.

## 5. Acceptance Criteria Validation

Evaluate whether each selected backlog item satisfies its
previously established acceptance criteria.

| Backlog Item | Acceptance Criteria | Result | Observations |
|---|---|---|---|
| SST-S2-01 | Deliverable in the format of the instructor's example, with the agreed content | Accepted | Checked by the developer against the instructor's examples; the instructor's formal confirmation is not recorded. |
| SST-S2-02 | Deliverable in the format of the instructor's example, with the agreed content | Accepted | Checked by the developer against the instructor's examples; the instructor's formal confirmation is not recorded. |
| SST-S2-03 | Deliverable in the format of the instructor's example, with the agreed content | Accepted | Checked by the developer against the instructor's examples; the instructor's formal confirmation is not recorded. |
| SST-S2-04 | Deliverable in the format of the instructor's example, with the agreed content | Accepted | Checked by the developer against the instructor's examples; the instructor's formal confirmation is not recorded. |
| SST-S2-05 | Deliverable in the format of the instructor's example, with the agreed content | Accepted | Checked by the developer against the instructor's examples; the instructor's formal confirmation is not recorded. |
| SST-S2-06 | Deliverable in the format of the instructor's example, with the agreed content | Accepted | Checked by the developer against the instructor's examples; the instructor's formal confirmation is not recorded. |
| SST-S2-07 | Deliverable in the format of the instructor's example, with the agreed content | Accepted | Checked by the developer against the instructor's examples; the instructor's formal confirmation is not recorded. |
| SST-S2-08 | Deliverable in the format of the instructor's example, with the agreed content | Accepted | Checked by the developer against the instructor's examples; the instructor's formal confirmation is not recorded. |
| SST-S2-09 | Deliverable in the format of the instructor's example, with the agreed content | Accepted | Checked by the developer against the instructor's examples; the instructor's formal confirmation is not recorded. |
| SST-S2-10 | Deliverable in the format of the instructor's example, with the agreed content | Accepted | Checked by the developer against the instructor's examples; the instructor's formal confirmation is not recorded. |

**Validation Results:**

- **Accepted:** The functionality satisfies the agreed
  acceptance criteria and Definition of Done.
- **Pending:** The functionality requires additional work
  or verification.
- **Rejected:** The demonstrated functionality does not
  satisfy the agreed requirements.

**Product Owner Feedback:**

No written feedback from the instructor is recorded for this sprint.

**Note:** An item that does not meet the Definition of Done
cannot be considered a completed product increment, even
if some functionality was demonstrated.

## 6. Product Owner and Stakeholder Feedback

Document the feedback received during the Sprint Review.

**Positive Feedback:**

- The deliverables follow the instructor's formats.
- The instructor's observations were applied to the definition.

**Observations and Recommendations:**

- The first wireframe drafts did not follow the instructor's examples and were redone.
- The initial count of 64 wireframes was unrealistic compared with the instructor's 15; the set was reduced to 19 by combining each list with its form.

**New Requirements and Feature Requests:**

- The developer reported that, according to the instructor, GPS tracking requires a native iOS or Android application (no written record).

**Priority Assessment:**

Start the backend development.

## 7. Pending Items and Unfinished Work

Identify all backlog items that were not completed during
the sprint and establish how they will be handled.

| ID | Pending Item | Reason | Proposed Action |
|---|---|---|---|
| PEND-001 | None | All planned items were completed | Not applicable |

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
| PB-001 | Backend foundation (parent issue and nine sub-issues) | New Requirement | High | Sprint 3 |
| PB-002 | Sprint management documents | Process | High | Applies to every sprint |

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
| DEC-001 | Combine each list and its form on one screen (19 wireframes in total) | Atuhaire Lucky Abigail | 2026-11-24 |
| DEC-002 | Study the instructor's example of each diagram type before drawing it | Atuhaire Lucky Abigail | 2026-11-27 |

**General Agreements:**

- The design package is the input of the backend development.

## 10. Release and Delivery Assessment

Evaluate whether the delivered increment is ready for release
or requires additional work before deployment.

**Release Status:**

Not applicable. The deliverables are documents and design artifacts.

**Version:** Not applicable

**Release Notes:**

No software release. The deliverables are documents and diagrams.

**Deployment Information:**

- Deployment Environment: Not applicable
- Deployment URL: Not applicable
- Release Date: Not applicable
- Related Pull Requests: Not applicable (no code was integrated in this sprint)
- Known Issues: None recorded.

**Release Decisions:**

No release decision was required in this sprint.

## 11. Sprint Review Summary

Provide a concise summary of the sprint results and the
decisions established during the meeting.

**Delivered Value:**

A complete design of the system: interface, behaviour, data, and architecture.

**Main Achievements:**

1. The instructor's observations were applied to the definition.
2. The 19 wireframes were completed in the instructor's format.
3. All the UML diagrams and the database diagram were completed.

**Outstanding Items:**

1. None.

**Priority for the Next Sprint:**

Backend development: technology decision, structure, Docker, database, and initial API.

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
| Document Code | ACT-SR-002 |
| Version | 1.0 |
| Project | SmartSchool Transit API |
| Organization | PrimeTek Africa - Codecamp Academy |
| Program | Advanced Full-Stack Software Development |
| Prepared By | Atuhaire Lucky Abigail (Scrum Master) |
| Last Updated | 2026-12-15 |
| Preparation Note | Catch-up documentation prepared on 2026-12-15, after three missed weeks, as part of following the software development methodology. The status values reflect the real state of the project at that date. Estimates, effort points and reflections are reconstructed and must be confirmed by the author. |

**End of Document**
