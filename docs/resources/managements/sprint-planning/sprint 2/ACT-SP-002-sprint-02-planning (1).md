# Sprint Planning Meeting Minutes – Sprint 2

**Document Code:** ACT-SP-002  
**Project:** SmartSchool Transit API  
**Sprint:** Sprint 2 – System Modelling and Design  
**Planning Date:** 2026-11-16  
**Sprint Start Date:** 2026-11-16  
**Sprint End Date:** 2026-11-27  
**Sprint Duration:** 10 working days (2 weeks: Monday 16 to Friday 20 November and Monday 23 to Friday 27 November; weekends are not working days)  
**Scrum Master:** Atuhaire Lucky Abigail  
**Product Owner:** Not assigned (individual project). Cristian Camilo Corte Ortiz acts as project reviewer.  
**Development Team:** Atuhaire Lucky Abigail (individual project)  
**Repository:** https://github.com/laatuhaire/smartschool-transit  
**GitHub Project:** https://github.com/users/laatuhaire/projects/2

---

## 1. Sprint Goal

**Sprint Goal:**

Complete the system modelling and design of SmartSchool Transit API: apply the instructor's feedback to the Project Definition Document, design the 19 wireframes of the system, and produce the UML diagrams and the database diagram, in the instructor's formats.

The sprint goal must be:
- Clear and understandable to all team members.
- Focused on a specific and achievable outcome.
- Aligned with the project's overall objectives.
- Realistic considering the sprint duration and team capacity.

**Expected Outcome:**

An improved Project Definition Document and the complete design package stored in the repository: 19 wireframes, 10 use case diagrams, 6 activity diagrams, 8 sequence diagrams, 5 state diagrams, 8 robustness diagrams, the class diagram, the database diagram, and the components diagram, all in the instructor's formats.

## 2. Selected Product Backlog Items

List the user stories, requirements, or backlog items selected
for this sprint.

| ID | User Story / Backlog Item | GitHub Issue | Priority | SP |
|---|---|---|---|---|
| SST-S2-01 | Apply the instructor's feedback to the Project Definition Document | New issue (closed) | High | 540 |
| SST-S2-02 | Wireframes of the whole system (19 wireframes: administrator and driver) | #2 and #3 | High | 900 |
| SST-S2-03 | Use case diagrams (10) | #6 | High | 240 |
| SST-S2-04 | Activity diagrams (6) | #4 | High | 180 |
| SST-S2-05 | Sequence diagrams (8) | #5 | High | 240 |
| SST-S2-06 | State diagrams (5) | #11 | Medium | 150 |
| SST-S2-07 | Robustness diagrams (8) | #9 | Medium | 240 |
| SST-S2-08 | Class diagram | #8 | Medium | 180 |
| SST-S2-09 | Database diagram | #7 | High | 180 |
| SST-S2-10 | Components diagram | #10 | Medium | 90 |
|  | **Total** |  |  | **2940** |

**Story Points Summary:**

- Total Story Points: 2940 (effort points, 1 point = 1 minute of estimated work, equal to 49 hours)
- Number of Selected Issues: 10
- Sprint Capacity: 3000 Story Points (one developer, ten working days of about five hours)

**Important Considerations:**

- All selected items must belong to the Product Backlog.
- Each item must have a clear description and objective.
- Priorities must be agreed upon with the Product Owner. In this individual project the priority follows the project roadmap and the instructor's guidance.
- Story Points must represent relative effort and complexity.
- The team must consider its actual capacity before committing.
- Modelling and design need two working weeks, because the wireframes and the UML diagrams cannot be completed in one week. All the modelling and design work belongs to this sprint.

## 3. Task Breakdown and Assignments

Decompose the selected backlog items into smaller technical
or organizational tasks.

| ID | Task Description | Related Issue | Assignee | Estimate |
|---|---|---|---|---|
| TASK-001 | Analyze the instructor's seven observations and decide the changes to the definition | SST-S2-01 | Atuhaire Lucky Abigail | 2 h |
| TASK-002 | Update the Project Definition Document and export it to PDF and Word | SST-S2-01 | Atuhaire Lucky Abigail | 7 h |
| TASK-003 | Study the instructor's wireframe examples, define the format, and decide the number of wireframes and the tool | SST-S2-02 | Atuhaire Lucky Abigail | 3 h |
| TASK-004 | Draw the 19 wireframes of the administrator and driver areas | SST-S2-02 | Atuhaire Lucky Abigail | 11 h |
| TASK-005 | Review the wireframes against the instructor's format and save them | SST-S2-02 | Atuhaire Lucky Abigail | 1 h |
| TASK-006 | Draw the use case diagrams | SST-S2-03 | Atuhaire Lucky Abigail | 4 h |
| TASK-007 | Draw the activity diagrams | SST-S2-04 | Atuhaire Lucky Abigail | 3 h |
| TASK-008 | Draw the sequence diagrams | SST-S2-05 | Atuhaire Lucky Abigail | 4 h |
| TASK-009 | Draw the state diagrams | SST-S2-06 | Atuhaire Lucky Abigail | 2.5 h |
| TASK-010 | Draw the robustness diagrams | SST-S2-07 | Atuhaire Lucky Abigail | 4 h |
| TASK-011 | Draw the class diagram | SST-S2-08 | Atuhaire Lucky Abigail | 3 h |
| TASK-012 | Draw the database diagram | SST-S2-09 | Atuhaire Lucky Abigail | 3 h |
| TASK-013 | Draw the components diagram | SST-S2-10 | Atuhaire Lucky Abigail | 1.5 h |
|  | **Total Estimated Effort** |  |  | **49 h** |

**Task Breakdown Guidelines:**

- Tasks must contribute to completing a selected backlog item.
- Each task must have a clear and actionable description.
- Assign a responsible team member to each task.
- Estimates should represent the expected working time.
- Avoid creating tasks that are too broad or difficult to track.
- Identify dependencies between tasks when applicable.

**Task Dependencies:** TASK-002 depends on TASK-001. TASK-004 depends on TASK-003; TASK-005 on TASK-004. The use case diagrams (TASK-006) come first among the diagrams; the activity, sequence, state, and robustness diagrams depend on them. The class and database diagrams depend on the requirements and the wireframes. The components diagram comes last.

**Note:** Story Points and estimated hours represent different
concepts. Story Points measure relative effort, complexity,
and uncertainty, while hours estimate working time.

## 4. Acceptance Criteria

Define the conditions that must be satisfied for each selected
user story or backlog item to be considered complete.

### SST-S2-01 – Apply the Instructor's Feedback to the Project Definition

**Description:**

Improve the Project Definition Document according to the instructor's observations.

**Acceptance Criteria:**

- [ ] The route planning approach is explained, separating the grouping of students from the sequencing of pickups.
- [ ] The 30-minute target is defined as the individual ride time, with its business rule.
- [ ] The decision about guardian access, the trip lifecycle, and the exceptional situations are recorded.
- [ ] The data relationships, the history, and the protection of sensitive data are described.
- [ ] The non-functional requirements are measurable, and the user stories have priorities, acceptance criteria, and links to requirements.

**Technical Considerations:**

- Capstone Technical Guidelines, sections 5.1 to 5.4.

### SST-S2-02 – Wireframes of the Whole System

**Description:**

Design the wireframes of the system in the format of the instructor's examples.

**Acceptance Criteria:**

- [ ] Nineteen wireframes exist: sign in, dashboard, live map, accounts, students, pickup points, fleet, school settings, plan generator, plan result, plan adjustment, trips, incidents, reports, and the five driver screens.
- [ ] Each wireframe has the header strip with identifier, role, and use case, the screen, and a footer with controls, entities, and alternative flows.
- [ ] Only white, grey, and black are used, with red only in notices and error messages.
- [ ] Each wireframe is linked to a user story; driver screens are drawn at phone width.

**Technical Considerations:**

- Tool: draw.io.
- Roles: administrator and driver.

### SST-S2-03 – Use Case Diagrams

**Description:**

Produce this design deliverable in the format of the instructor's examples.

**Acceptance Criteria:**

- [ ] Ten diagrams exist, one per module, with the actor steps and the system steps.

**Technical Considerations:**

- Tool: draw.io.
- Reference: the instructor's examples for this diagram type.

### SST-S2-04 – Activity Diagrams

**Description:**

Produce this design deliverable in the format of the instructor's examples.

**Acceptance Criteria:**

- [ ] Six diagrams exist for the main workflows, with initial and final nodes, actions, and decisions.

**Technical Considerations:**

- Tool: draw.io.
- Reference: the instructor's examples for this diagram type.

### SST-S2-05 – Sequence Diagrams

**Description:**

Produce this design deliverable in the format of the instructor's examples.

**Acceptance Criteria:**

- [ ] Eight diagrams exist with boundary, control, and entity objects and named messages.

**Technical Considerations:**

- Tool: draw.io.
- Reference: the instructor's examples for this diagram type.

### SST-S2-06 – State Diagrams

**Description:**

Produce this design deliverable in the format of the instructor's examples.

**Acceptance Criteria:**

- [ ] Five diagrams exist, including the trip lifecycle with its states and labelled transitions.

**Technical Considerations:**

- Tool: draw.io.
- Reference: the instructor's examples for this diagram type.

### SST-S2-07 – Robustness Diagrams

**Description:**

Produce this design deliverable in the format of the instructor's examples.

**Acceptance Criteria:**

- [ ] Eight diagrams exist, each with an error message and a confirmation message.

**Technical Considerations:**

- Tool: draw.io.
- Reference: the instructor's examples for this diagram type.

### SST-S2-08 – Class Diagram

**Description:**

Produce this design deliverable in the format of the instructor's examples.

**Acceptance Criteria:**

- [ ] The domain classes have attributes, methods, and multiplicities.

**Technical Considerations:**

- Tool: draw.io.
- Reference: the instructor's examples for this diagram type.

### SST-S2-09 – Database Diagram

**Description:**

Produce this design deliverable in the format of the instructor's examples.

**Acceptance Criteria:**

- [ ] All tables are shown with keys and relationships; the location points and audit entries are marked as MongoDB collections.

**Technical Considerations:**

- Tool: draw.io.
- Reference: the instructor's examples for this diagram type.

### SST-S2-10 – Components Diagram

**Description:**

Produce this design deliverable in the format of the instructor's examples.

**Acceptance Criteria:**

- [ ] The clients, the API server, the databases, and the external services are shown with labelled connections.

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

- [ ] The updated definition and all the diagrams are saved in the repository.
- [ ] Each deliverable follows the format of the instructor's example of its type.

> The items about code, automated tests, and code review do not apply, because the deliverables are documents and diagrams.

## 6. Sprint Schedule and Work Plan

Define the expected distribution of activities throughout
the sprint.

| Date / Period | Planned Activities | Responsible |
|---|---|---|
| 2026-11-16 | Sprint planning; analysis of the instructor's observations; start of the definition update (TASK-001, TASK-002) | Atuhaire Lucky Abigail |
| 2026-11-17 | Finish the definition update (TASK-002) | Atuhaire Lucky Abigail |
| 2026-11-18 | Study the instructor's wireframe examples; decide the format, the count, and the tool (TASK-003) | Atuhaire Lucky Abigail |
| 2026-11-19 | Wireframes (TASK-004) | Atuhaire Lucky Abigail |
| 2026-11-20 | Wireframes (TASK-004) | Atuhaire Lucky Abigail |
| 2026-11-23 | Wireframes review (TASK-005); use case diagrams (TASK-006) | Atuhaire Lucky Abigail |
| 2026-11-24 | Activity and sequence diagrams (TASK-007, TASK-008) | Atuhaire Lucky Abigail |
| 2026-11-25 | State and robustness diagrams (TASK-009, TASK-010) | Atuhaire Lucky Abigail |
| 2026-11-26 | Class, database, and components diagrams (TASK-011, TASK-012, TASK-013) | Atuhaire Lucky Abigail |
| 2026-11-27 | Review, save in the repository, sprint review and retrospective | Atuhaire Lucky Abigail |

**Sprint Events:**

| Event | Planned Date | Participants |
|---|---|---|
| Sprint Planning | 2026-11-16 | Atuhaire Lucky Abigail |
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
| RISK-001 | The planned deliverables are many for two weeks | High | High | Prioritize the wireframes and the use cases and follow the instructor's examples |
| RISK-002 | The deliverables do not match the instructor's formats | High | Medium | Study an example of each type before drawing it |
| RISK-003 | Knowledge gaps because some lessons were missed | Medium | Medium | Ask the instructor or classmates for the missed material |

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

- The instructor's observations on the definition.
- The instructor's examples of each wireframe and diagram type in the course repository.
- The updated definition, which drives the design.

**Constraints:**

- Available development time: ten working days (Monday to Friday, two weeks).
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
| Sprint Number | 2 |
| Sprint Duration | 10 working days (2 weeks: Monday 16 to Friday 20 November and Monday 23 to Friday 27 November; weekends are not working days) |
| Selected Backlog Items | 10 |
| Selected GitHub Issues | 10 backlog items (#2, #3, #4 to #11, and one issue for the definition update) |
| Total Story Points | 2940 |
| Estimated Working Hours | 49 |
| Team Members | 1 |
| Sprint Start Date | 2026-11-16 |
| Sprint End Date | 2026-11-27 |

**Sprint Commitment:**

The developer commits to improving the Project Definition Document and to completing the whole system modelling and design: 19 wireframes, the UML diagrams, and the database diagram. With this package the backend development can start.

## 11. Approval and Attendance

Record the participants involved in the sprint planning
meeting and their agreement with the established plan.

| Participant | Role | Approval / Confirmation | Date |
|---|---|---|---|
| Not assigned (individual project) | Product Owner | Not applicable | - |
| Atuhaire Lucky Abigail | Scrum Master and Developer | Confirmed | 2026-12-15 |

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
| Last Updated | 2026-12-15 |
| Preparation Note | Catch-up documentation prepared on 2026-12-15, after three missed weeks, as part of following the software development methodology. The status values reflect the real state of the project at that date. Estimates, effort points and reflections are reconstructed and must be confirmed by the author. |

**End of Document**
