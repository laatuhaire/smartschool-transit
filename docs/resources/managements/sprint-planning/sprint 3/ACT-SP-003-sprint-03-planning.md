# Sprint Planning Meeting Minutes – Sprint 3

**Document Code:** ACT-SP-003  
**Project:** SmartSchool Transit API  
**Sprint:** Sprint 3 – System Modelling and Design (Part 2)  
**Planning Date:** 2026-11-23  
**Sprint Start Date:** 2026-11-23  
**Sprint End Date:** 2026-11-27  
**Sprint Duration:** 5 working days (1 week, Monday to Friday)  
**Scrum Master:** Atuhaire Lucky Abigail  
**Product Owner:** Not assigned (individual project). Cristian Camilo Corte Ortiz acts as project reviewer.  
**Development Team:** Atuhaire Lucky Abigail (individual project)  
**Repository:** https://github.com/laatuhaire/smartschool-transit  
**GitHub Project:** https://github.com/users/laatuhaire/projects/2

---

## 1. Sprint Goal

**Sprint Goal:**

Redo the access and home wireframes in the instructor's format and design the wireframes of the data setup, route planning, trips, reports, and driver areas of the system, so that the interface of the whole system is defined before the UML diagrams.

The sprint goal must be:
- Clear and understandable to all team members.
- Focused on a specific and achievable outcome.
- Aligned with the project's overall objectives.
- Realistic considering the sprint duration and team capacity.

**Expected Outcome:**

A complete set of 19 wireframes, in the instructor's format, linked to the user stories and stored in the repository.

## 2. Selected Product Backlog Items

List the user stories, requirements, or backlog items selected
for this sprint.

| ID | User Story / Backlog Item | GitHub Issue | Priority | SP |
|---|---|---|---|---|
| SST-S3-01 | Access and Home wireframes in the instructor's format (rework of the wireframes drawn in Sprint 2) | #2 | High | 300 |
| SST-S3-02 | Data setup, route planning, trips, reports, and driver wireframes (W-05 to W-19) | #3 | High | 1200 |
|  | **Total** |  |  | **1500** |

**Story Points Summary:**

- Total Story Points: 1500 (effort points, 1 point = 1 minute of estimated work, equal to 25 hours)
- Number of Selected Issues: 2
- Sprint Capacity: 1500 Story Points (one developer, five working days of about five hours)

**Important Considerations:**

- All selected items must belong to the Product Backlog.
- Each item must have a clear description and objective.
- Priorities must be agreed upon with the Product Owner. In this individual project the priority follows the Capstone roadmap and the instructor's guidance.
- Story Points must represent relative effort and complexity.
- The team must consider its actual capacity before committing.


## 3. Task Breakdown and Assignments

Decompose the selected backlog items into smaller technical
or organizational tasks.

| ID | Task Description | Related Issue | Assignee | Estimate |
|---|---|---|---|---|
| TASK-001 | Study the instructor's wireframe examples again: header, footer, colors, hatched placeholders, red only in notices | SST-S3-01 | Atuhaire Lucky Abigail | 1 h |
| TASK-002 | Redo the wireframes W-01 to W-04 (sign in, dashboard, live fleet map, accounts) in the instructor's format | SST-S3-01 | Atuhaire Lucky Abigail | 4 h |
| TASK-003 | Reduce the number of wireframes by combining each list with its form on one screen (19 instead of 64) | SST-S3-02 | Atuhaire Lucky Abigail | 1 h |
| TASK-004 | Data setup wireframes W-05 to W-08 (students, pickup point, fleet, school settings) | SST-S3-02 | Atuhaire Lucky Abigail | 5 h |
| TASK-005 | Route planning wireframes W-09 to W-11 (generate, result, adjust and approve) | SST-S3-02 | Atuhaire Lucky Abigail | 4 h |
| TASK-006 | Trips, incidents, and reports wireframes W-12 to W-14 | SST-S3-02 | Atuhaire Lucky Abigail | 4 h |
| TASK-007 | Driver wireframes W-15 to W-19 (phone width) | SST-S3-02 | Atuhaire Lucky Abigail | 4 h |
| TASK-008 | Review all wireframes against the instructor's format and save them in the repository | SST-S3-02 | Atuhaire Lucky Abigail | 2 h |
|  | **Total Estimated Effort** |  |  | **25 h** |

**Task Breakdown Guidelines:**

- Tasks must contribute to completing a selected backlog item.
- Each task must have a clear and actionable description.
- Assign a responsible team member to each task.
- Estimates should represent the expected working time.
- Avoid creating tasks that are too broad or difficult to track.
- Identify dependencies between tasks when applicable.

**Task Dependencies:** TASK-002 depends on TASK-001. TASK-004 to TASK-007 depend on TASK-003. TASK-008 depends on all the previous tasks.

**Note:** Story Points and estimated hours represent different
concepts. Story Points measure relative effort, complexity,
and uncertainty, while hours estimate working time.

## 4. Acceptance Criteria

Define the conditions that must be satisfied for each selected
user story or backlog item to be considered complete.

### SST-S3-01 – Access and Home Wireframes in the Instructor's Format

**Description:**

Redo the sign in, dashboard, live fleet map, and account administration wireframes so that they follow the format of the instructor's examples.

**Acceptance Criteria:**

- [ ] Four wireframes exist (W-01 to W-04).
- [ ] Each wireframe has the dark header strip with identifier, role, and use case, the screen, and a footer with controls, entities, and alternative flows.
- [ ] Only white, grey, and black are used, with red only in notices and error messages.
- [ ] Each wireframe is linked to a user story of the project definition.

**Technical Considerations:**

- Tool: draw.io.
- Reference: the wireframe examples of the course repository.

### SST-S3-02 – Data Setup, Route Planning, Trips, Reports, and Driver Wireframes

**Description:**

Design the remaining wireframes of the system, combining each list and its form on one screen as in the instructor's examples.

**Acceptance Criteria:**

- [ ] Fifteen wireframes exist (W-05 to W-19) and the total set is 19.
- [ ] Each wireframe follows the instructor's format.
- [ ] Each wireframe is linked to user stories and functional requirements.
- [ ] The driver screens are drawn at phone width as pages of the same web application.
- [ ] Error, empty, and exception states are shown.

**Technical Considerations:**

- The set covers the administrator and driver roles.
- The wireframes must be consistent with the requirements and user stories of the definition.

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

- [ ] The wireframes are saved in the repository in draw.io format.
- [ ] The wireframes use the format of the instructor's examples.

> The items about code, automated tests, and code review do not apply, because the deliverables are diagrams.

## 6. Sprint Schedule and Work Plan

Define the expected distribution of activities throughout
the sprint.

| Date / Period | Planned Activities | Responsible |
|---|---|---|
| 2026-11-23 | Sprint planning; study the instructor's examples; redo W-01 to W-04 (TASK-001, TASK-002) | Atuhaire Lucky Abigail |
| 2026-11-24 | Decide the wireframe count; data setup wireframes W-05 to W-08 (TASK-003, TASK-004) | Atuhaire Lucky Abigail |
| 2026-11-25 | Route planning wireframes W-09 to W-11 (TASK-005) | Atuhaire Lucky Abigail |
| 2026-11-26 | Trips, incidents, and reports wireframes W-12 to W-14; driver wireframes W-15 to W-19 (TASK-006, TASK-007) | Atuhaire Lucky Abigail |
| 2026-11-27 | Review against the instructor's format and save in the repository (TASK-008); sprint review and retrospective | Atuhaire Lucky Abigail |

**Sprint Events:**

| Event | Planned Date | Participants |
|---|---|---|
| Sprint Planning | 2026-11-23 | Atuhaire Lucky Abigail |
| Daily Scrum | Daily self check-in on the GitHub Project board (individual project) | Atuhaire Lucky Abigail |
| Sprint Review | 2026-11-27 | Atuhaire Lucky Abigail and the instructor (reviewer) |
| Sprint Retrospective | 2026-11-27 | Atuhaire Lucky Abigail |

**Note:** The schedule represents the team's work plan.
Adjustments may be made during the sprint when necessary,
without losing focus on the Sprint Goal.

## 7. Risks and Mitigation Strategies

Identify potential risks that could affect the team's ability
to achieve the Sprint Goal.

| ID | Risk Description | Impact | Probability | Mitigation Strategy |
|---|---|---|---|---|
| RISK-001 | The wireframes again do not follow the instructor's format | High | Low | Compare every wireframe with the examples before saving it |
| RISK-002 | The number of screens is too large for one week | High | Medium | Combine each list and its form on one screen, as the instructor does, to reach 19 wireframes |
| RISK-003 | The driver screens depend on the decision between a web application and a native application | Medium | Medium | Draw the driver screens as phone-width pages of the same web application, so they work in either case |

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

- The instructor's wireframe examples in the course repository.
- The project definition (requirements and user stories).
- The wireframes drawn in Sprint 2, which are reworked.

**Constraints:**

- Available development time: one working week (Monday to Friday).
- Team availability: one person.
- Academic requirements: the wireframes must follow the instructor's format.
- The UML diagrams cannot start before the wireframes are defined.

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
| Selected Backlog Items | 2 |
| Selected GitHub Issues | 2 (#2 and #3) |
| Total Story Points | 1500 |
| Estimated Working Hours | 25 |
| Team Members | 1 |
| Sprint Start Date | 2026-11-23 |
| Sprint End Date | 2026-11-27 |

**Sprint Commitment:**

The developer commits to redoing the access and home wireframes in the instructor's format and to designing the remaining wireframes of the system, 19 in total. They define the interface that the UML diagrams of Sprint 4 will use.

## 11. Approval and Attendance

Record the participants involved in the sprint planning
meeting and their agreement with the established plan.

| Participant | Role | Approval / Confirmation | Date |
|---|---|---|---|
| Not assigned (individual project) | Product Owner | Not applicable | - |
| Atuhaire Lucky Abigail | Scrum Master and Developer | Confirmed | 2026-12-13 |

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
| Last Updated | 2026-12-13 |
| Preparation Note | This document was prepared retroactively on 2026-12-13 from the project history. The task estimates and the effort points are reconstructed and must be confirmed by the author. |

**End of Document**
