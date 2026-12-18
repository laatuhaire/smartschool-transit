# Sprint Review Meeting Minutes – Sprint 4

**Document Code:** ACT-SR-004  
**Project:** SmartSchool Transit API  
**Sprint:** Sprint 4 – Remaining Backend Functionality and System Development  
**Review Date:** 2026-12-15  
**Sprint Start Date:** 2026-12-07  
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

No additional stakeholders are recorded for this sprint.

## 2. Sprint Goal Evaluation

**Original Sprint Goal:**

Implement the remaining backend functionality: authentication and authorization, the management APIs, the transport planning and route services, the trip lifecycle, the MongoDB services, validation and security, and the tests of everything implemented.

**General Outcome:**

Catch-up record: the sprint is planned and documented, and its implementation has not started. No functionality of this sprint is reported as implemented or technically verified.

**Sprint Performance Summary:**

- Planned Story Points: 1500
- Completed Story Points: 0
- Incomplete Story Points: 1500
- Number of Planned Backlog Items: 10
- Number of Completed Backlog Items: 0

**Sprint Goal Achievement:**

The sprint is defined with its goal, backlog, tasks, and acceptance criteria. The implementation follows the earlier sprints and will be recorded here when the items are done.

## 3. Sprint Backlog Review

Evaluate the status of every backlog item selected during
Sprint Planning.

| ID | Backlog Item | Status | Planned SP | Completed SP |
|---|---|---|---|---|
| SST-S4-01 | Implement user authentication and login | Not Started | 120 | 0 |
| SST-S4-02 | Implement role-based authorization | Not Started | 90 | 0 |
| SST-S4-03 | Implement user, school and driver management APIs | Not Started | 150 | 0 |
| SST-S4-04 | Implement student, guardian and consent management APIs | Not Started | 150 | 0 |
| SST-S4-05 | Implement vehicle and pickup-point management APIs | Not Started | 120 | 0 |
| SST-S4-06 | Implement transport planning and route management services | Not Started | 240 | 0 |
| SST-S4-07 | Implement trip, stop-event and incident management | Not Started | 210 | 0 |
| SST-S4-08 | Implement MongoDB location-point and audit-entry services | Not Started | 90 | 0 |
| SST-S4-09 | Implement API validation, error handling and security | Not Started | 120 | 0 |
| SST-S4-10 | Add and run backend tests for the implemented functionality | Not Started | 210 | 0 |
|  | **Total** |  | **1500** | **0** |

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
| INC-001 | Sprint planning document | Goal, backlog, tasks, acceptance criteria, and plan of the sprint | docs/management/records/sprints/sprint-04 |

**Demonstration Environment:**

- Application URL: http://localhost (development)
- API Documentation: Not available yet
- Repository: https://github.com/laatuhaire/smartschool-transit
- Deployment Environment: Development (Docker Compose on the developer's laptop)
- Demonstration Date: Not available (no formal demonstration meeting is recorded)

**Demonstration Notes:**

No software functionality is demonstrated for this sprint, because its implementation has not started.

**Technical Evidence:**

- The sprint planning document in docs/management/records/sprints/sprint-04.

## 5. Acceptance Criteria Validation

Evaluate whether each selected backlog item satisfies its
previously established acceptance criteria.

| Backlog Item | Acceptance Criteria | Result | Observations |
|---|---|---|---|
| SST-S4-01 | Implement user authentication and login | Pending | Implementation has not started. |
| SST-S4-02 | Implement role-based authorization | Pending | Implementation has not started. |
| SST-S4-03 | Implement user, school and driver management APIs | Pending | Implementation has not started. |
| SST-S4-04 | Implement student, guardian and consent management APIs | Pending | Implementation has not started. |
| SST-S4-05 | Implement vehicle and pickup-point management APIs | Pending | Implementation has not started. |
| SST-S4-06 | Implement transport planning and route management services | Pending | Implementation has not started. |
| SST-S4-07 | Implement trip, stop-event and incident management | Pending | Implementation has not started. |
| SST-S4-08 | Implement MongoDB location-point and audit-entry services | Pending | Implementation has not started. |
| SST-S4-09 | Implement API validation, error handling and security | Pending | Implementation has not started. |
| SST-S4-10 | Add and run backend tests for the implemented functionality | Pending | Implementation has not started. |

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

- The sprint follows the original project definition, the wireframes, the UML diagrams, and the database diagram.

**Observations and Recommendations:**

- Every issue must have its own branch named after the issue, with a pull request and checks.
- Tests and continuous integration must run in GitHub Actions.

**New Requirements and Feature Requests:**

- None recorded.

**Priority Assessment:**

Complete the backend foundation first, then implement the remaining backend functionality.

## 7. Pending Items and Unfinished Work

Identify all backlog items that were not completed during
the sprint and establish how they will be handled.

| ID | Pending Item | Reason | Proposed Action |
|---|---|---|---|
| PEND-001 | Implement user authentication and login | Implementation has not started | Implement one issue per branch and update this document |
| PEND-002 | Implement role-based authorization | Implementation has not started | Implement one issue per branch and update this document |
| PEND-003 | Implement user, school and driver management APIs | Implementation has not started | Implement one issue per branch and update this document |
| PEND-004 | Implement student, guardian and consent management APIs | Implementation has not started | Implement one issue per branch and update this document |
| PEND-005 | Implement vehicle and pickup-point management APIs | Implementation has not started | Implement one issue per branch and update this document |
| PEND-006 | Implement transport planning and route management services | Implementation has not started | Implement one issue per branch and update this document |
| PEND-007 | Implement trip, stop-event and incident management | Implementation has not started | Implement one issue per branch and update this document |
| PEND-008 | Implement MongoDB location-point and audit-entry services | Implementation has not started | Implement one issue per branch and update this document |
| PEND-009 | Implement API validation, error handling and security | Implementation has not started | Implement one issue per branch and update this document |
| PEND-010 | Add and run backend tests for the implemented functionality | Implementation has not started | Implement one issue per branch and update this document |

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
| PB-001 | Remaining Backend Functionality and System Development (parent issue and sub-issues) | Pending Work | High | SST-S4 |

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
| DEC-001 | Implement the sprints in order and update the documents with the real results | Atuhaire Lucky Abigail | 2026-12-11 |

**General Agreements:**

- The status of each item is updated on the project board when it is implemented.

## 10. Release and Delivery Assessment

Evaluate whether the delivered increment is ready for release
or requires additional work before deployment.

**Release Status:**

Not applicable. No software was delivered in this sprint.

**Version:** Not applicable

**Release Notes:**

No release.

**Deployment Information:**

- Deployment Environment: Not applicable
- Deployment URL: Not applicable
- Release Date: Not applicable
- Related Pull Requests: Not applicable (no code was integrated for this sprint yet)
- Known Issues: The implementation of this sprint has not started.

**Release Decisions:**

No release decision was required in this sprint.

## 11. Sprint Review Summary

Provide a concise summary of the sprint results and the
decisions established during the meeting.

**Delivered Value:**

A defined and documented sprint, ready to be implemented.

**Main Achievements:**

1. The sprint goal, backlog, and acceptance criteria were defined.
2. The tasks follow the original architecture.

**Outstanding Items:**

1. 10 backlog items pending implementation.

**Priority for the Next Sprint:**

Complete the backend foundation first, then implement the remaining backend functionality.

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
| Document Code | ACT-SR-004 |
| Version | 1.0 |
| Project | SmartSchool Transit API |
| Organization | PrimeTek Africa - Codecamp Academy |
| Program | Advanced Full-Stack Software Development |
| Prepared By | Atuhaire Lucky Abigail (Scrum Master) |
| Last Updated | 2026-12-15 |
| Preparation Note | Catch-up documentation prepared on 2026-12-15, after three missed weeks, as part of following the software development methodology. The status values reflect the real state of the project at that date: items marked In Progress or Not Started are planned activities and are not reported as implemented or technically verified. Estimates, effort points and reflections are reconstructed and must be confirmed by the author. The document will be updated with the real results when the items are implemented. |

**End of Document**
