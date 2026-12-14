# Sprint Review Meeting Minutes – Sprint 2

**Document Code:** ACT-SR-002  
**Project:** SmartSchool Transit API  
**Sprint:** Sprint 2 – System Modelling and Design (Part 1)  
**Review Date:** 2026-11-20  
**Sprint Start Date:** 2026-11-16  
**Sprint End Date:** 2026-11-20  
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

Start the system modelling and design phase: apply the instructor's observations to the Project Definition Document, and design the wireframes of the access and home area of the system (sign in, dashboard, live fleet map, and account administration) following the format of the instructor's wireframe examples.

**General Outcome:**

The goal was partially achieved: the definition was improved, but the wireframes drawn in this sprint did not follow the instructor's format and were not accepted.

**Sprint Performance Summary:**

- Planned Story Points: 1080
- Completed Story Points: 540
- Incomplete Story Points: 540
- Number of Planned Backlog Items: 2
- Number of Completed Backlog Items: 1

**Sprint Goal Achievement:**

The Project Definition Document now addresses the instructor's observations. The first four wireframes were drawn but must be redone in the instructor's format, so the wireframe item is not complete.

## 3. Sprint Backlog Review

Evaluate the status of every backlog item selected during
Sprint Planning.

| ID | Backlog Item | Status | Planned SP | Completed SP |
|---|---|---|---|---|
| SST-S2-01 | Apply the instructor's feedback to the Project Definition Document | Done | 540 | 540 |
| SST-S2-02 | Access and Home wireframes | In Progress | 540 | 0 |
|  | **Total** |  | **1080** | **540** |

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

- The wireframe item is In Progress because the drafts did not meet its acceptance criteria.

## 4. Product Increment Demonstration

Document the functionality, improvements, and technical
deliverables demonstrated during the Sprint Review.

| ID | Increment / Functionality | Description | Evidence |
|---|---|---|---|
| INC-001 | Improved Project Definition Document | Definition updated with the route planning approach, the 30-minute rule, the trip lifecycle, the exceptional situations, the data relationships, and measurable requirements with user stories | Updated document (PDF and Word) in docs/project_definition |

**Demonstration Environment:**

- Application URL: Not applicable (the deliverables of this sprint are documents and diagrams)
- API Documentation: Not applicable
- Repository: https://github.com/laatuhaire/smartschool-transit
- Deployment Environment: Not applicable
- Demonstration Date: Not available (no formal demonstration meeting is recorded)

**Demonstration Notes:**

The updated definition was prepared in PDF and Word format. The drafted wireframes are not presented as a delivered increment.

**Technical Evidence:**

- The updated Project Definition Document (PDF and Word).
- The wireframe drafts, compared with the instructor's examples on 2026-11-20.

## 5. Acceptance Criteria Validation

Evaluate whether each selected backlog item satisfies its
previously established acceptance criteria.

| Backlog Item | Acceptance Criteria | Result | Observations |
|---|---|---|---|
| SST-S2-01 | All seven observations are addressed in the document | Pending | The developer considers the observations addressed; a formal confirmation by the instructor is not recorded. |
| SST-S2-02 | The wireframes follow the instructor's format | Rejected | The drafts differ from the instructor's examples (text style, header strip, app bar, panels, footer with controls, entities, and alternative flows). |

**Validation Results:**

- **Accepted:** The functionality satisfies the agreed
  acceptance criteria and Definition of Done.
- **Pending:** The functionality requires additional work
  or verification.
- **Rejected:** The demonstrated functionality does not
  satisfy the agreed requirements.

**Product Owner Feedback:**

No written feedback from the instructor is recorded for this sprint. The comparison with his examples (shown in class on 2026-11-20) revealed the difference in format.

**Note:** An item that does not meet the Definition of Done
cannot be considered a completed product increment, even
if some functionality was demonstrated.

## 6. Product Owner and Stakeholder Feedback

Document the feedback received during the Sprint Review.

**Positive Feedback:**

- The seven observations were organized and applied one by one.

**Observations and Recommendations:**

- The drafted wireframes do not follow the format of the instructor's examples.
- The set of wireframes was not planned against the instructor's reference (15 wireframes for his project).

**New Requirements and Feature Requests:**

- The developer reported that, according to the instructor, GPS tracking is possible if the application is native for iOS or Android (no written record).

**Priority Assessment:**

Redo the wireframes in the instructor's format and define a realistic number of wireframes.

## 7. Pending Items and Unfinished Work

Identify all backlog items that were not completed during
the sprint and establish how they will be handled.

| ID | Pending Item | Reason | Proposed Action |
|---|---|---|---|
| PEND-001 | Access and Home wireframes in the instructor's format | The drafts did not follow the instructor's examples | Rework in Sprint 3 (SST-S3-01) |
| PEND-002 | Remaining wireframes of the system | Not started | Plan in Sprint 3 (SST-S3-02) |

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
| PB-001 | Rework the access and home wireframes in the instructor's format | Pending Work | High | #2 |
| PB-002 | Wireframes for data setup, route planning, trips, reports, and driver | New Requirement | High | #3 |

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
| DEC-001 | Redo the wireframes in the instructor's format | Atuhaire Lucky Abigail | 2026-11-23 |
| DEC-002 | Study the instructor's examples before starting each type of diagram | Atuhaire Lucky Abigail | 2026-11-23 |

**General Agreements:**

- Every deliverable is compared with the instructor's example before it is saved.
- Wireframes continue in Sprint 3.

## 10. Release and Delivery Assessment

Evaluate whether the delivered increment is ready for release
or requires additional work before deployment.

**Release Status:**

Not applicable. This sprint delivered documents and design artifacts, not a software release.

**Version:** Not applicable

**Release Notes:**

No software release. The deliverable is the updated Project Definition Document.

**Deployment Information:**

- Deployment Environment: Not applicable
- Deployment URL: Not applicable
- Release Date: Not applicable
- Related Pull Requests: Not applicable (no code was integrated in this sprint)
- Known Issues: The wireframes of this sprint do not follow the instructor's format.

**Release Decisions:**

No release decision was required in this sprint.

## 11. Sprint Review Summary

Provide a concise summary of the sprint results and the
decisions established during the meeting.

**Delivered Value:**

A definition that is closer to approval and a clear understanding of the format expected for the design deliverables.

**Main Achievements:**

1. The instructor's seven observations were applied to the definition.
2. The mismatch between the wireframe drafts and the instructor's format was detected.

**Outstanding Items:**

1. Wireframes in the instructor's format.
2. The remaining wireframes of the system.

**Priority for the Next Sprint:**

Redo the access and home wireframes and complete the wireframe set.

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
| Document Code | ACT-SR-002 |
| Version | 1.0 |
| Project | SmartSchool Transit API |
| Organization | PrimeTek Africa - Codecamp Academy |
| Program | Advanced Full-Stack Software Development |
| Prepared By | Atuhaire Lucky Abigail (Scrum Master) |
| Last Updated | 2026-12-13 |
| Preparation Note | This document was prepared retroactively on 2026-12-13 from the project history. Estimates, effort points and reflections are reconstructed from the project record and must be confirmed and edited by the author. |

**End of Document**
