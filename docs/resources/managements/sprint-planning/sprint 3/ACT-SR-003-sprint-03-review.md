# Sprint Review Meeting Minutes – Sprint 3

**Document Code:** ACT-SR-003  
**Project:** SmartSchool Transit API  
**Sprint:** Sprint 3 – System Modelling and Design (Part 2)  
**Review Date:** 2026-11-27  
**Sprint Start Date:** 2026-11-23  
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

Redo the access and home wireframes in the instructor's format and design the wireframes of the data setup, route planning, trips, reports, and driver areas of the system, so that the interface of the whole system is defined before the UML diagrams.

**General Outcome:**

The goal was partially achieved: the access and home wireframes were redone in the instructor's format and 10 more wireframes (W-05 to W-14) were uploaded, but the set of 19 was not complete.

**Sprint Performance Summary:**

- Planned Story Points: 1500
- Completed Story Points: 300
- Incomplete Story Points: 1200
- Number of Planned Backlog Items: 2
- Number of Completed Backlog Items: 1

**Sprint Goal Achievement:**

Fourteen of the 19 wireframes exist in the repository. The driver wireframes (W-15 to W-19) are still pending, so the second item is not complete.

## 3. Sprint Backlog Review

Evaluate the status of every backlog item selected during
Sprint Planning.

| ID | Backlog Item | Status | Planned SP | Completed SP |
|---|---|---|---|---|
| SST-S3-01 | Access and Home wireframes in the instructor's format | Done | 300 | 300 |
| SST-S3-02 | Data setup, route planning, trips, reports, and driver wireframes (W-05 to W-19) | In Progress | 1200 | 0 |
|  | **Total** |  | **1500** | **300** |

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

- SST-S3-02 is In Progress: wireframes W-05 to W-14 exist, W-15 to W-19 are pending.

## 4. Product Increment Demonstration

Document the functionality, improvements, and technical
deliverables demonstrated during the Sprint Review.

| ID | Increment / Functionality | Description | Evidence |
|---|---|---|---|
| INC-001 | Access and Home wireframes (W-01 to W-04) | Sign in, dashboard, live fleet map, and account administration in the instructor's format | Files in docs/resources/wireframes |

**Demonstration Environment:**

- Application URL: Not applicable (the deliverables of this sprint are documents and diagrams)
- API Documentation: Not applicable
- Repository: https://github.com/laatuhaire/smartschool-transit
- Deployment Environment: Not applicable
- Demonstration Date: Not available (no formal demonstration meeting is recorded)

**Demonstration Notes:**

The wireframes W-01 to W-14 were uploaded to the repository in the commit "Add data setup wireframes". Only W-01 to W-04 count as a completed increment, because the second item is not complete.

**Technical Evidence:**

- Commit "Add data setup wireframes" with the wireframes W-01 to W-14.
- Folder docs/resources/wireframes in the repository.

## 5. Acceptance Criteria Validation

Evaluate whether each selected backlog item satisfies its
previously established acceptance criteria.

| Backlog Item | Acceptance Criteria | Result | Observations |
|---|---|---|---|
| SST-S3-01 | Four wireframes in the instructor's format, linked to user stories | Accepted | The developer checked the wireframes against the instructor's examples; a formal confirmation by the instructor is not recorded. |
| SST-S3-02 | Fifteen additional wireframes (W-05 to W-19) | Pending | Ten wireframes (W-05 to W-14) exist; the driver wireframes W-15 to W-19 are missing. |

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

- The wireframes now follow the instructor's format.

**Observations and Recommendations:**

- The initial count of 64 wireframes was unrealistic compared with the instructor's 15; the set was reduced to 19 by combining each list with its form.
- The design phase is taking more weeks than planned.

**New Requirements and Feature Requests:**

- Driver screens must work in the browser of a phone (same web application).

**Priority Assessment:**

Finish the wireframes and start the UML diagrams.

## 7. Pending Items and Unfinished Work

Identify all backlog items that were not completed during
the sprint and establish how they will be handled.

| ID | Pending Item | Reason | Proposed Action |
|---|---|---|---|
| PEND-001 | Driver wireframes W-15 to W-19 | The sprint capacity was used by the other wireframes | Plan in Sprint 4 (SST-S4-01) |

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
| PB-001 | Driver wireframes (phone width) | Pending Work | High | #3 |
| PB-002 | UML diagrams and database diagram | New Requirement | High | #4 to #11 |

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
| DEC-002 | Draw the driver screens as phone-width pages of the same web application | Atuhaire Lucky Abigail | 2026-11-26 |

**General Agreements:**

- The UML diagrams start after the wireframes are complete.
- Each sprint is closed on Friday with its review and retrospective.

## 10. Release and Delivery Assessment

Evaluate whether the delivered increment is ready for release
or requires additional work before deployment.

**Release Status:**

Not applicable. This sprint delivered documents and design artifacts, not a software release.

**Version:** Not applicable

**Release Notes:**

No software release. The deliverables are wireframes.

**Deployment Information:**

- Deployment Environment: Not applicable
- Deployment URL: Not applicable
- Release Date: Not applicable
- Related Pull Requests: Not applicable (no code was integrated in this sprint)
- Known Issues: The driver wireframes are missing.

**Release Decisions:**

No release decision was required in this sprint.

## 11. Sprint Review Summary

Provide a concise summary of the sprint results and the
decisions established during the meeting.

**Delivered Value:**

An interface design in the instructor's format for the access, data setup, route planning, trips, and reports areas.

**Main Achievements:**

1. The access and home wireframes were redone in the instructor's format.
2. Ten more wireframes were designed and uploaded.
3. The number of wireframes was reduced from 64 to 19.

**Outstanding Items:**

1. Driver wireframes W-15 to W-19.
2. All UML diagrams and the database diagram.

**Priority for the Next Sprint:**

Complete the wireframes and produce the UML diagrams and the database diagram.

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
| Document Code | ACT-SR-003 |
| Version | 1.0 |
| Project | SmartSchool Transit API |
| Organization | PrimeTek Africa - Codecamp Academy |
| Program | Advanced Full-Stack Software Development |
| Prepared By | Atuhaire Lucky Abigail (Scrum Master) |
| Last Updated | 2026-12-13 |
| Preparation Note | This document was prepared retroactively on 2026-12-13 from the project history. Estimates, effort points and reflections are reconstructed from the project record and must be confirmed and edited by the author. |

**End of Document**
