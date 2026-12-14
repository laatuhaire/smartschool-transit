# Sprint Retrospective Meeting Minutes – Sprint 4

**Document Code:** ACT-RET-004  
**Project:** SmartSchool Transit API  
**Sprint:** Sprint 4 – System Modelling and Design (Part 3): UML Diagrams and Database Design  
**Retrospective Date:** 2026-12-11  
**Sprint Start Date:** 2026-11-30  
**Sprint End Date:** 2026-12-11  
**Scrum Master:** Atuhaire Lucky Abigail  
**Repository:** https://github.com/laatuhaire/smartschool-transit  
**GitHub Project:** https://github.com/users/laatuhaire/projects/2

---

## 1. Participants

Record the team members who participated in the retrospective.

| Name | Role | Attendance |
|---|---|---|
| Atuhaire Lucky Abigail | Scrum Master and Developer | Present |

**Meeting Notes:**

Individual project: the retrospective was prepared by the developer. There is no Product Owner and no other team member.

## 2. Overall Sprint Evaluation

Evaluate the sprint's overall performance and determine
whether the team achieved its established Sprint Goal.

**Sprint Goal:**

Complete the system modelling and design: finish the driver wireframes and produce the UML diagrams (use case, activity, sequence, state, robustness, class, components) and the database diagram, in the instructor's format.

**General Assessment:**

All the design deliverables were completed in the instructor's formats. The design phase took four weeks in total, the sprint lasted two weeks, and the code phase has not started, so the project is behind the schedule of the other projects.

**Sprint Completion Rate:**

- Planned Story Points: 2820
- Completed Story Points: 2820
- Incomplete Story Points: 0
- Completion Rate: 100%

**Completion Rate Calculation:**

Completion Rate = (Completed Story Points / Planned Story
Points) * 100

**Sprint Goal Achievement:**

The sprint goal was achieved: wireframes, UML diagrams, and the database design are complete.

**Important Accomplishments:**

- The 19 wireframes and all the UML diagrams were completed.
- The class and database diagrams were simplified to common data types.
- The technology decision for the backend was made.

**Pending Work:**

- The backend has not started.
- The sprint management documents and milestones are created retroactively.

## 3. What Went Well?

Identify the practices, decisions, and activities that
contributed positively to the sprint.

| ID | Positive Aspect | Impact | Explanation |
|---|---|---|---|
| POS-001 | Completed all the modelling deliverables in the instructor's formats | High | The implementation can start without further modelling. |
| POS-002 | Kept the wireframes, user stories, and diagrams consistent | Medium | The design is traceable. |
| POS-003 | Simplified the data types in the class and database diagrams | Medium | The design matches the knowledge level of the course. |

**Discussion Questions:**

- What helped us achieve our Sprint Goal?
- Which development practices worked particularly well?
- How effective was our communication and collaboration?
- Did our task assignments and estimates work as expected?
- What should we continue doing in future sprints?

## 4. What Challenges Did We Face?

Identify the problems, difficulties, and obstacles encountered
during the sprint.

| ID | Challenge / Difficulty | Root Cause | Impact |
|---|---|---|---|
| IMP-001 | The design phase took four weeks and delayed the coding | Rework and a late start of the diagrams | High |
| IMP-002 | The sprint documents, milestones, and the branch and pull request practice were missing | They were not applied from the first sprint | High |
| IMP-003 | The sprint numbers in the issue titles were incorrect | The issue number was used as the sprint number | Medium |

**Discussion Questions:**

- Which tasks took longer than expected?
- Did we encounter technical difficulties or unexpected bugs?
- Were there communication or coordination problems?
- Did we have difficulties with the technologies or tools?
- Were our initial estimates realistic?
- Did external dependencies affect our progress?

**Important:** Focus on identifying the causes of problems
rather than assigning blame to individual team members.

## 5. What Can We Improve?

Identify opportunities to improve the team's workflow,
technical practices, collaboration, and planning.

| ID | Improvement Opportunity | Expected Benefit | Priority |
|---|---|---|---|
| MEJ-001 | Start the backend immediately, with small issues and one branch each | Visible progress and a clean history | High |
| MEJ-002 | Run the database in Docker from the first backend issue | The system behaves the same on Windows and on a Linux server | High |
| MEJ-003 | Add continuous integration to every pull request | Early detection of errors | Medium |

**Discussion Questions:**

- How can we improve our sprint planning?
- What could make our development process more efficient?
- How can we improve code quality and testing?
- What technical knowledge should the team strengthen?
- How can we reduce blockers and unnecessary delays?
- What should we change in the next sprint?

## 6. Improvement Action Items

Convert the identified improvement opportunities into
specific actions that the team can implement and track.

| ID | Action Item | Related Improvement | Responsible | Due Date |
|---|---|---|---|---|
| ACT-001 | Create the Sprint 5 milestone, the parent issue, and the ten sub-issues | MEJ-001 | Atuhaire Lucky Abigail | 2026-12-14 |
| ACT-002 | Create the Docker Compose environment with PostgreSQL | MEJ-002 | Atuhaire Lucky Abigail | 2026-12-15 |
| ACT-003 | Create the GitHub Actions workflow and the repository secrets | MEJ-003 | Atuhaire Lucky Abigail | 2026-12-18 |

**Action Item Requirements:**

- Every action must be specific and achievable.
- Each action must have an assigned responsible person.
- Define a realistic completion date.
- Prioritize actions according to their expected impact.
- Create corresponding GitHub Issues when applicable.
- Review the progress of these actions in the next
  retrospective.

**Success Criteria:**

The actions are successful when the backend runs in containers, each issue has its branch and pull request, and the CI check is green.

## 7. Team Agreements and Commitments

Document the agreements established during the retrospective
to improve the team's performance in future sprints.

**Technical Agreements:**

- Use Node.js, Express, and PostgreSQL in Docker; postpone MongoDB, GraphQL, and Socket.IO.
- Use migrations for the schema and seeders for the initial data.

**Collaboration Agreements:**

- Record every important decision in an architecture decision record.

**Process Improvements:**

- Name each branch after its issue and merge through a pull request.
- Plan Sprint 5 before writing code.

**Follow-up:**

- Improvement actions will be tracked through GitHub Projects.
- Each action will have an assigned responsible person.
- Progress will be reviewed during the next sprint.
- Unresolved actions will be reassessed in the next
  retrospective.

## 8. Retrospective Summary

Provide a concise summary of the team's findings and
commitments.

**Key Takeaways:**

1. A complete design allows a fast start of the code.
2. The management practices must be applied from the first day of the code phase.
3. A small and realistic scope protects the delivery.

**Main Improvement Priority:**

Start the backend foundation in containers with one branch per issue.

**Expected Outcome for the Next Sprint:**

A backend foundation delivered in Sprint 5 with passing tests.

---

## Document Control

| Field | Description |
|---|---|
| Document Title | Sprint Retrospective Meeting Minutes |
| Document Code | ACT-RET-004 |
| Version | 1.0 |
| Project | SmartSchool Transit API |
| Organization | PrimeTek Africa - Codecamp Academy |
| Program | Advanced Full-Stack Software Development |
| Prepared By | Atuhaire Lucky Abigail (Scrum Master) |
| Last Updated | 2026-12-13 |
| Preparation Note | This document was prepared retroactively on 2026-12-13 from the project history. Estimates, effort points and reflections are reconstructed from the project record and must be confirmed and edited by the author. |

**End of Document**
