# Sprint Planning Meeting Minutes – Sprint 2

**Document Code:** ACT-SP-002  
**Project:** SmartSchool Transit API  
**Sprint:** Sprint 2 – System Modelling and Design (Part 1)  
**Planning Date:** 2026-11-16  
**Sprint Start Date:** 2026-11-16  
**Sprint End Date:** 2026-11-20  
**Sprint Duration:** 5 working days (1 week, Monday to Friday)  
**Scrum Master:** Atuhaire Lucky Abigail  
**Product Owner:** Not assigned (individual project). Cristian Camilo Corte Ortiz acts as project reviewer.  
**Development Team:** Atuhaire Lucky Abigail (individual project)  
**Repository:** https://github.com/laatuhaire/smartschool-transit  
**GitHub Project:** https://github.com/users/laatuhaire/projects/2

---

## 1. Sprint Goal

**Sprint Goal:**

Start the system modelling and design phase: apply the instructor's
observations to the Project Definition Document, and design the
wireframes of the access and home area of the system (sign in,
dashboard, live fleet map, and account administration) following the
format of the instructor's wireframe examples.

The sprint goal must be:
- Clear and understandable to all team members.
- Focused on a specific and achievable outcome.
- Aligned with the project's overall objectives.
- Realistic considering the sprint duration and team capacity.

**Expected Outcome:**

An improved Project Definition Document that addresses the instructor's
seven observations, and the first four wireframes of the system, stored
in the repository, which become the base for the remaining wireframes
and the UML diagrams of Sprint 3.

## 2. Selected Product Backlog Items

List the user stories, requirements, or backlog items selected
for this sprint.

| ID | User Story / Backlog Item | GitHub Issue | Priority | SP |
|---|---|---|---|---|
| SST-S2-01 | Apply the instructor's feedback to the Project Definition Document: route planning, definition of the 30-minute rule, guardian access, trip lifecycle, exceptional situations, data relationships, and measurable requirements with user stories (pending work from Sprint 1) | New issue to be created and closed | High | 540 |
| SST-S2-02 | Access and Home wireframes: sign in, dashboard, live fleet map, and account administration | #2 | High | 540 |
| | **Total** | | | **1080** |

**Story Points Summary:**

- Total Story Points: 1080 (effort points, 1 point = 1 minute of estimated work, equal to 18 hours)
- Number of Selected Issues: 2
- Sprint Capacity: 1500 Story Points (one developer, five working days of about five hours)

**Important Considerations:**

- All selected items must belong to the Product Backlog. SST-S2-01 comes from the instructor's review of Sprint 1, and SST-S2-02 belongs to Phase 2 (system modelling) of the Capstone roadmap.
- Each item must have a clear description and objective.
- Priorities must be agreed upon with the Product Owner. In this individual project the priority follows the instructor's guidance.
- Story Points must represent relative effort and complexity.
- The team must consider its actual capacity before committing.

## 3. Task Breakdown and Assignments

Decompose the selected backlog items into smaller technical
or organizational tasks.

| ID | Task Description | Related Issue | Assignee | Estimate |
|---|---|---|---|---|
| TASK-001 | Analyze the instructor's seven observations and decide the changes to the definition | SST-S2-01 | Atuhaire Lucky Abigail | 2 h |
| TASK-002 | Update the Project Definition Document (route planning, 30-minute rule, guardian access, trip lifecycle, exceptions, data model, requirements, user stories) | SST-S2-01 | Atuhaire Lucky Abigail | 6 h |
| TASK-003 | Export the updated definition to PDF and Word | SST-S2-01 | Atuhaire Lucky Abigail | 1 h |
| TASK-004 | Study the instructor's wireframe examples and define the wireframe format | SST-S2-02 | Atuhaire Lucky Abigail | 2 h |
| TASK-005 | Decide the number of wireframes and the drawing tool | SST-S2-02 | Atuhaire Lucky Abigail | 1 h |
| TASK-006 | Draw the sign in, dashboard, live fleet map, and account administration wireframes | SST-S2-02 | Atuhaire Lucky Abigail | 5 h |
| TASK-007 | Review the wireframes against the instructor's format and save them in the repository | SST-S2-02 | Atuhaire Lucky Abigail | 1 h |
| | **Total Estimated Effort** | | | **18 h** |

**Task Breakdown Guidelines:**

- Tasks must contribute to completing a selected backlog item.
- Each task must have a clear and actionable description.
- Assign a responsible team member to each task.
- Estimates should represent the expected working time.
- Avoid creating tasks that are too broad or difficult to track.
- Identify dependencies between tasks when applicable.

**Task Dependencies:** TASK-002 depends on TASK-001. TASK-003 depends on TASK-002. TASK-005 depends on TASK-004. TASK-006 depends on TASK-005. TASK-007 depends on TASK-006.

**Note:** Story Points and estimated hours represent different
concepts. Story Points measure relative effort, complexity,
and uncertainty, while hours estimate working time.

## 4. Acceptance Criteria

Define the conditions that must be satisfied for each selected
user story or backlog item to be considered complete.

### SST-S2-01 – Apply the Instructor's Feedback to the Project Definition

**Description:**

Improve the Project Definition Document according to the instructor's
observations, so that the project can be approved before the design
and implementation phases continue.

**Acceptance Criteria:**

- [ ] The document explains how route planning works, separating the grouping of students from the sequencing of pickups.
- [ ] The 30-minute target is defined as the time each individual student spends inside the vehicle, not the duration of the whole trip, with the corresponding business rule.
- [ ] The decision about guardian access is recorded (administrator and driver workflows first).
- [ ] The trip lifecycle is defined, with its states, who can change them, and under which conditions.
- [ ] Exceptional situations (absent student, student not found, incorrect pickup point) have clear rules.
- [ ] The relationships between students, guardians, pickup points, vehicles, drivers, and trips are described, and the history and the protection of sensitive data are addressed.
- [ ] The non-functional requirements are measurable, and the user stories have priorities, acceptance criteria, and links to the functional requirements.

**Technical Considerations:**

- Follow the Capstone Technical Guidelines, sections 5.1 to 5.4 (requirements and business rules).
- The route planning approach must start with a simple algorithm and allow the administrator to review and adjust the proposed routes.
- The updated document must remain consistent with the proposed technologies and their justification.
- Testing requirement: review of the document against the instructor's list of observations.

### SST-S2-02 – Access and Home Wireframes

**Description:**

Design the first group of wireframes of the system: sign in, dashboard
(home), live fleet map, and account administration, as the base of the
graphical user interface and of the use cases.

**Acceptance Criteria:**

- [ ] Four wireframes exist: sign in, dashboard, live fleet map, and account administration.
- [ ] Each wireframe follows the instructor's format: header with identifier, role, and use case; the screen; and a footer with controls, entities, and alternative flows.
- [ ] Each wireframe is linked to a user story of the project definition.
- [ ] The error and empty states are shown (for example invalid credentials).
- [ ] Only the colors of the instructor's examples are used: white, grey, and black, with red only in notices and error messages.
- [ ] The files are saved in the repository in editable draw.io format.

**Technical Considerations:**

- Tool: draw.io (the tool used for the UML diagrams).
- Screens for two roles: administrator and driver.
- The wireframes must be consistent with the requirements and user stories of the definition.
- Testing requirement: review against the instructor's wireframe examples.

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

- [ ] The updated definition and the wireframes are saved in the repository.
- [ ] The wireframes use the format of the instructor's examples.

> For this sprint the items about code, automated tests, and code review do not apply, because the deliverables are documents and diagrams.

## 6. Sprint Schedule and Work Plan

Define the expected distribution of activities throughout
the sprint.

| Date / Period | Planned Activities | Responsible |
|---|---|---|
| 2026-11-16 | Sprint planning; analysis of the instructor's observations (TASK-001); start of the definition update (TASK-002) | Atuhaire Lucky Abigail |
| 2026-11-17 | Finish the definition update and export it to PDF and Word (TASK-002, TASK-003) | Atuhaire Lucky Abigail |
| 2026-11-18 | Study the instructor's wireframe examples; decide the wireframe format, the number of wireframes, and the tool (TASK-004, TASK-005) | Atuhaire Lucky Abigail |
| 2026-11-19 | Draw the sign in, dashboard, live fleet map, and account administration wireframes (TASK-006) | Atuhaire Lucky Abigail |
| 2026-11-20 | Review the wireframes against the instructor's format and save them (TASK-007); sprint review and retrospective | Atuhaire Lucky Abigail |

**Sprint Events:**

| Event | Planned Date | Participants |
|---|---|---|
| Sprint Planning | 2026-11-16 | Atuhaire Lucky Abigail |
| Daily Scrum | Daily self check-in on the GitHub Project board (individual project) | Atuhaire Lucky Abigail |
| Sprint Review | 2026-11-20 | Atuhaire Lucky Abigail and the instructor (reviewer) |
| Sprint Retrospective | 2026-11-20 | Atuhaire Lucky Abigail |

**Note:** The schedule represents the team's work plan.
Adjustments may be made during the sprint when necessary,
without losing focus on the Sprint Goal.

## 7. Risks and Mitigation Strategies

Identify potential risks that could affect the team's ability
to achieve the Sprint Goal.

| ID | Risk Description | Impact | Probability | Mitigation Strategy |
|---|---|---|---|---|
| RISK-001 | The wireframes do not follow the format expected by the instructor | High | Medium | Study the instructor's examples before drawing and ask for feedback on the first wireframe |
| RISK-002 | Changes to the project definition affect the design work that follows | Medium | Medium | Close the definition update first (by 2026-11-17) before starting the wireframes |
| RISK-003 | Time is lost learning the drawing tool and the format | Low | Medium | Use draw.io, which is already used for the UML diagrams, and reuse components between wireframes |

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

- The instructor's observations on the Project Definition Document.
- The instructor's wireframe examples in the course repository (capstone-project-resources/wireframes).
- The updated definition, which drives the content of the wireframes.

**Constraints:**

- Available development time: one working week (Monday to Friday).
- Team availability: one person.
- Academic requirements: the wireframes must follow the instructor's format.
- The remaining wireframes and the UML diagrams cannot fit in this sprint and continue in Sprint 3.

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
| Sprint Number | 2 |
| Sprint Duration | 5 working days (1 week) |
| Selected Backlog Items | 2 |
| Selected GitHub Issues | 2 (#2 and one new issue for the definition update) |
| Total Story Points | 1080 |
| Estimated Working Hours | 18 |
| Team Members | 1 |
| Sprint Start Date | 2026-11-16 |
| Sprint End Date | 2026-11-20 |

**Sprint Commitment:**

The developer commits to improving the Project Definition Document
according to the instructor's observations and to designing the first
four wireframes of the system (sign in, dashboard, live fleet map, and
account administration). These items start the system modelling and
design phase, which continues in Sprint 3 with the remaining wireframes
and the UML diagrams.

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
| Document Code | ACT-SP-002 |
| Version | 1.0 |
| Project | SmartSchool Transit API |
| Organization | PrimeTek Africa - Codecamp Academy |
| Program | Advanced Full-Stack Software Development |
| Prepared By | Atuhaire Lucky Abigail (Scrum Master) |
| Last Updated | 2026-12-13 |
| Preparation Note | This document was prepared retroactively on 2026-12-13 from the project history. The task estimates and the effort points are reconstructed and must be confirmed by the author. |

**End of Document**
