# Sprint Planning Meeting Minutes – Sprint 4

**Document Code:** ACT-SP-004  
**Project:** SmartSchool Transit API  
**Sprint:** Sprint 4 – System Modelling and Design (Part 3): UML Diagrams and Database Design  
**Planning Date:** 2026-11-30  
**Sprint Start Date:** 2026-11-30  
**Sprint End Date:** 2026-12-11  
**Sprint Duration:** 10 working days (2 weeks, Monday 30 November to Friday 11 December)  
**Scrum Master:** Atuhaire Lucky Abigail  
**Product Owner:** Not assigned (individual project). Cristian Camilo Corte Ortiz acts as project reviewer.  
**Development Team:** Atuhaire Lucky Abigail (individual project)  
**Repository:** https://github.com/laatuhaire/smartschool-transit  
**GitHub Project:** https://github.com/users/laatuhaire/projects/2

---

## 1. Sprint Goal

**Sprint Goal:**

Complete the system modelling and design: finish the driver wireframes and produce the UML diagrams (use case, activity, sequence, state, robustness, class, components) and the database diagram, in the instructor's format.

The sprint goal must be:
- Clear and understandable to all team members.
- Focused on a specific and achievable outcome.
- Aligned with the project's overall objectives.
- Realistic considering the sprint duration and team capacity.

**Expected Outcome:**

A complete design package stored in the repository: 19 wireframes, 10 use case diagrams, 6 activity diagrams, 8 sequence diagrams, 5 state diagrams, 8 robustness diagrams, 1 class diagram, 1 database diagram, and 1 components diagram.

## 2. Selected Product Backlog Items

List the user stories, requirements, or backlog items selected
for this sprint.

| ID | User Story / Backlog Item | GitHub Issue | Priority | SP |
|---|---|---|---|---|
| SST-S4-01 | Driver wireframes W-15 to W-19 (completion of the wireframe set) | #3 | High | 240 |
| SST-S4-02 | Activity diagrams (6) | #4 | High | 300 |
| SST-S4-03 | Sequence diagrams (8) | #5 | High | 420 |
| SST-S4-04 | Use case diagrams (10) | #6 | High | 420 |
| SST-S4-05 | Database diagram | #7 | High | 300 |
| SST-S4-06 | Class diagram | #8 | Medium | 300 |
| SST-S4-07 | Robustness diagrams (8) | #9 | Medium | 420 |
| SST-S4-08 | Components diagram | #10 | Medium | 150 |
| SST-S4-09 | State diagrams (5) | #11 | Medium | 270 |
|  | **Total** |  |  | **2820** |

**Story Points Summary:**

- Total Story Points: 2820 (effort points, 1 point = 1 minute of estimated work, equal to 47 hours)
- Number of Selected Issues: 9
- Sprint Capacity: 3000 Story Points (one developer, ten working days of about five hours)

**Important Considerations:**

- All selected items must belong to the Product Backlog.
- Each item must have a clear description and objective.
- Priorities must be agreed upon with the Product Owner. In this individual project the priority follows the Capstone roadmap and the instructor's guidance.
- Story Points must represent relative effort and complexity.
- The team must consider its actual capacity before committing.
- This sprint lasts two weeks because the design deliverables could not be completed in one working week.

## 3. Task Breakdown and Assignments

Decompose the selected backlog items into smaller technical
or organizational tasks.

| ID | Task Description | Related Issue | Assignee | Estimate |
|---|---|---|---|---|
| TASK-001 | Draw the driver wireframes W-15 to W-19 | SST-S4-01 | Atuhaire Lucky Abigail | 4 h |
| TASK-002 | Draw the 6 activity diagrams | SST-S4-02 | Atuhaire Lucky Abigail | 5 h |
| TASK-003 | Draw the 8 sequence diagrams | SST-S4-03 | Atuhaire Lucky Abigail | 7 h |
| TASK-004 | Draw the 10 use case diagrams | SST-S4-04 | Atuhaire Lucky Abigail | 7 h |
| TASK-005 | Draw the database diagram with simple data types | SST-S4-05 | Atuhaire Lucky Abigail | 5 h |
| TASK-006 | Draw the class diagram with simple data types | SST-S4-06 | Atuhaire Lucky Abigail | 5 h |
| TASK-007 | Draw the 8 robustness diagrams | SST-S4-07 | Atuhaire Lucky Abigail | 7 h |
| TASK-008 | Draw the components diagram | SST-S4-08 | Atuhaire Lucky Abigail | 2.5 h |
| TASK-009 | Draw the 5 state diagrams | SST-S4-09 | Atuhaire Lucky Abigail | 4.5 h |
|  | **Total Estimated Effort** |  |  | **47 h** |

**Task Breakdown Guidelines:**

- Tasks must contribute to completing a selected backlog item.
- Each task must have a clear and actionable description.
- Assign a responsible team member to each task.
- Estimates should represent the expected working time.
- Avoid creating tasks that are too broad or difficult to track.
- Identify dependencies between tasks when applicable.

**Task Dependencies:** The use case diagrams (TASK-004) come first; the activity, sequence, state, and robustness diagrams depend on them. The database diagram (TASK-005) and the class diagram (TASK-006) depend on the requirements and the wireframes. The components diagram (TASK-008) comes last.

**Note:** Story Points and estimated hours represent different
concepts. Story Points measure relative effort, complexity,
and uncertainty, while hours estimate working time.

## 4. Acceptance Criteria

Define the conditions that must be satisfied for each selected
user story or backlog item to be considered complete.

### SST-S4-01 – Driver wireframes (W-15 to W-19)

**Description:**

Produce this design deliverable in the format of the instructor's examples.

**Acceptance Criteria:**

- [ ] Five phone-width wireframes exist in the instructor's format.
- [ ] Each is linked to a user story.

**Technical Considerations:**

- Tool: draw.io.
- Reference: the instructor's examples for this diagram type.

### SST-S4-02 – Activity diagrams

**Description:**

Produce this design deliverable in the format of the instructor's examples.

**Acceptance Criteria:**

- [ ] Six activity diagrams exist, including login, student registration, plan generation, plan approval, running a trip, and handling an exception.
- [ ] Decisions have yes and no branches.

**Technical Considerations:**

- Tool: draw.io.
- Reference: the instructor's examples for this diagram type.

### SST-S4-03 – Sequence diagrams

**Description:**

Produce this design deliverable in the format of the instructor's examples.

**Acceptance Criteria:**

- [ ] Eight sequence diagrams exist with boundary, control, and entity objects.
- [ ] Each message is named and ordered.

**Technical Considerations:**

- Tool: draw.io.
- Reference: the instructor's examples for this diagram type.

### SST-S4-04 – Use case diagrams

**Description:**

Produce this design deliverable in the format of the instructor's examples.

**Acceptance Criteria:**

- [ ] Ten use case diagrams exist, one per module.
- [ ] Each shows the actor steps and the system steps.

**Technical Considerations:**

- Tool: draw.io.
- Reference: the instructor's examples for this diagram type.

### SST-S4-05 – Database diagram

**Description:**

Produce this design deliverable in the format of the instructor's examples.

**Acceptance Criteria:**

- [ ] All tables of the system are shown with simple data types (int, varchar, text, date, time, datetime, double, boolean).
- [ ] Primary keys, foreign keys, unique keys, and relationships are shown.

**Technical Considerations:**

- Tool: draw.io.
- Reference: the instructor's examples for this diagram type.

### SST-S4-06 – Class diagram

**Description:**

Produce this design deliverable in the format of the instructor's examples.

**Acceptance Criteria:**

- [ ] The domain classes are shown with attributes, methods, and multiplicities.
- [ ] Simple data types are used.

**Technical Considerations:**

- Tool: draw.io.
- Reference: the instructor's examples for this diagram type.

### SST-S4-07 – Robustness diagrams

**Description:**

Produce this design deliverable in the format of the instructor's examples.

**Acceptance Criteria:**

- [ ] Eight robustness diagrams exist, each with an error message and a confirmation message.
- [ ] They match the sequence diagrams.

**Technical Considerations:**

- Tool: draw.io.
- Reference: the instructor's examples for this diagram type.

### SST-S4-08 – Components diagram

**Description:**

Produce this design deliverable in the format of the instructor's examples.

**Acceptance Criteria:**

- [ ] The web application, the API server, the databases, and the external services are shown with their connections.
- [ ] The protocols are labelled.

**Technical Considerations:**

- Tool: draw.io.
- Reference: the instructor's examples for this diagram type.

### SST-S4-09 – State diagrams

**Description:**

Produce this design deliverable in the format of the instructor's examples.

**Acceptance Criteria:**

- [ ] Five state diagrams exist, including the trip lifecycle (Planned, Ready, In Progress, Completed, Cancelled).
- [ ] Transitions are labelled with events.

**Technical Considerations:**

- Tool: draw.io.
- Reference: the instructor's examples for this diagram type.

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

- [ ] All diagrams are saved in the repository in draw.io format.
- [ ] Each diagram follows the format of the instructor's example of its type.

> The items about code, automated tests, and code review do not apply, because the deliverables are diagrams.

## 6. Sprint Schedule and Work Plan

Define the expected distribution of activities throughout
the sprint.

| Date / Period | Planned Activities | Responsible |
|---|---|---|
| 2026-11-30 | Sprint planning; driver wireframes (TASK-001) | Atuhaire Lucky Abigail |
| 2026-12-01 | Activity diagrams (TASK-002) | Atuhaire Lucky Abigail |
| 2026-12-02 | Sequence diagrams (TASK-003) | Atuhaire Lucky Abigail |
| 2026-12-03 | Use case diagrams (TASK-004) | Atuhaire Lucky Abigail |
| 2026-12-04 | Use case diagrams, continued (TASK-004) | Atuhaire Lucky Abigail |
| 2026-12-07 | Database diagram (TASK-005) | Atuhaire Lucky Abigail |
| 2026-12-08 | Class diagram and components diagram (TASK-006, TASK-008) | Atuhaire Lucky Abigail |
| 2026-12-09 | Robustness diagrams (TASK-007) | Atuhaire Lucky Abigail |
| 2026-12-10 | State diagrams (TASK-009) | Atuhaire Lucky Abigail |
| 2026-12-11 | Review, save in the repository, sprint review and retrospective | Atuhaire Lucky Abigail |

**Sprint Events:**

| Event | Planned Date | Participants |
|---|---|---|
| Sprint Planning | 2026-11-30 | Atuhaire Lucky Abigail |
| Daily Scrum | Daily self check-in on the GitHub Project board (individual project) | Atuhaire Lucky Abigail |
| Sprint Review | 2026-12-11 | Atuhaire Lucky Abigail and the instructor (reviewer) |
| Sprint Retrospective | 2026-12-11 | Atuhaire Lucky Abigail |

**Note:** The schedule represents the team's work plan.
Adjustments may be made during the sprint when necessary,
without losing focus on the Sprint Goal.

## 7. Risks and Mitigation Strategies

Identify potential risks that could affect the team's ability
to achieve the Sprint Goal.

| ID | Risk Description | Impact | Probability | Mitigation Strategy |
|---|---|---|---|---|
| RISK-001 | There are too many diagrams for the available time | High | High | Follow the instructor's counts, reuse components, and draw the most important diagrams first |
| RISK-002 | A diagram does not match the instructor's format | Medium | Medium | Study an example of each type before drawing it |
| RISK-003 | The coding phase is delayed because modelling uses the whole sprint | High | High | Close the design phase on 2026-12-11 and start the backend in the next sprint |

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

- The wireframes and the project definition.
- The instructor's examples of each diagram type.
- The requirements and user stories, which drive the diagrams.

**Constraints:**

- Available development time: ten working days.
- Team availability: one person.
- Academic requirements: the instructor's formats and counts.
- No source code is written in this sprint.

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
| Sprint Number | 4 |
| Sprint Duration | 10 working days (2 weeks, Monday 30 November to Friday 11 December) |
| Selected Backlog Items | 9 |
| Selected GitHub Issues | 9 (#3 follow-up and #4 to #11) |
| Total Story Points | 2820 |
| Estimated Working Hours | 47 |
| Team Members | 1 |
| Sprint Start Date | 2026-11-30 |
| Sprint End Date | 2026-12-11 |

**Sprint Commitment:**

The developer commits to completing the system modelling and design: the driver wireframes, 10 use case diagrams, 6 activity diagrams, 8 sequence diagrams, 5 state diagrams, 8 robustness diagrams, the class diagram, the database diagram, and the components diagram. With these, the next sprint can start the backend.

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
| Document Code | ACT-SP-004 |
| Version | 1.0 |
| Project | SmartSchool Transit API |
| Organization | PrimeTek Africa - Codecamp Academy |
| Program | Advanced Full-Stack Software Development |
| Prepared By | Atuhaire Lucky Abigail (Scrum Master) |
| Last Updated | 2026-12-13 |
| Preparation Note | This document was prepared retroactively on 2026-12-13 from the project history. The task estimates and the effort points are reconstructed and must be confirmed by the author. |

**End of Document**
