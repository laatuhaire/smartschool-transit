# Sprint Retrospective Meeting Minutes – Sprint 3

**Document Code:** ACT-RET-003  
**Project:** SmartSchool Transit API  
**Sprint:** Sprint 3 – Backend Development  
**Retrospective Date:** 2026-12-15  
**Sprint Start Date:** 2026-11-30  
**Sprint End Date:** 2026-12-04  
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

Start the backend development of the original architecture: a Node.js and Express API, PostgreSQL and MongoDB running in Docker, the database schema and relationships, an initial versioned API with a health endpoint, and automated tests with CI/CD.

**General Assessment:**

The backend foundation is in progress. The structure, the configuration, the Docker environment with PostgreSQL and MongoDB, the database connections, and the initial API are reported as done. Some migrations, the constraints, the tests, and the CI/CD are still in progress. The developer missed about three weeks of the course activities and is catching up.

**Sprint Completion Rate:**

- Planned Story Points: 1350
- Completed Story Points: 720
- Incomplete Story Points: 630
- Completion Rate: 53%

**Completion Rate Calculation:**

Completion Rate = (Completed Story Points / Planned Story
Points) * 100

**Sprint Goal Achievement:**

The sprint goal is partially achieved: five of the nine items are reported as done, as reported by the developer.

**Important Accomplishments:**

- The backend project, the Docker environment, and the database connections were set up and tested.
- The Sequelize CLI was configured, the migrations were generated, and the roles migration was executed.
- The initial API and the health endpoint were created.
- The milestone and the issues of the sprint were created on GitHub.

**Pending Work:**

- The written technology decision.
- The remaining migrations and the database constraints.
- The backend tests and the GitHub Actions CI/CD.

## 3. What Went Well?

Identify the practices, decisions, and activities that
contributed positively to the sprint.

| ID | Positive Aspect | Impact | Explanation |
|---|---|---|---|
| POS-001 | The Docker environment runs PostgreSQL and MongoDB with health checks | High | The system behaves the same on Windows and on a Linux server. |
| POS-002 | Both database connections were tested before using them | Medium | Connection problems are found early. |
| POS-003 | The milestone and the issues were created and each issue gets its own branch | Medium | The work is traceable. |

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
| IMP-001 | The backend started late | About three weeks of the course activities were missed | High |
| IMP-002 | Several items are still in progress | The generated migrations must be executed and checked one by one | Medium |
| IMP-003 | Tests and CI/CD are not complete | They depend on the migrations and the constraints | Medium |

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
| MEJ-001 | Execute and verify the migrations one at a time | A database that matches the design | High |
| MEJ-002 | Write the tests together with each issue | Early detection of errors | High |
| MEJ-003 | Record the decisions in writing when they are taken | A traceable architecture | Medium |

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
| ACT-001 | Execute the remaining migrations and add the constraints | MEJ-001 | Atuhaire Lucky Abigail | 2026-12-16 |
| ACT-002 | Write the technology decision records | MEJ-003 | Atuhaire Lucky Abigail | 2026-12-16 |
| ACT-003 | Add the tests and the GitHub Actions workflow | MEJ-002 | Atuhaire Lucky Abigail | 2026-12-17 |

**Action Item Requirements:**

- Every action must be specific and achievable.
- Each action must have an assigned responsible person.
- Define a realistic completion date.
- Prioritize actions according to their expected impact.
- Create corresponding GitHub Issues when applicable.
- Review the progress of these actions in the next
  retrospective.

**Success Criteria:**

The actions are successful when all the tables exist, the constraints reject invalid data, and the CI check is green on a pull request.

## 7. Team Agreements and Commitments

Document the agreements established during the retrospective
to improve the team's performance in future sprints.

**Technical Agreements:**

- Keep the architecture of the project: PostgreSQL, MongoDB, Node.js, and Express.
- Add a test for every constraint.

**Collaboration Agreements:**

- Share the real progress with the instructor every Friday.

**Process Improvements:**

- One issue, one branch, one pull request.
- Update the sprint documents with the real results.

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

1. A containerized environment gives a solid base.
2. Migrations must be verified, not only generated.
3. Documentation and implementation must advance together.

**Main Improvement Priority:**

Complete the backend foundation and start the authentication.

**Expected Outcome for the Next Sprint:**

A verified backend foundation with tests and CI.

---

## Document Control

| Field | Description |
|---|---|
| Document Title | Sprint Retrospective Meeting Minutes |
| Document Code | ACT-RET-003 |
| Version | 1.0 |
| Project | SmartSchool Transit API |
| Organization | PrimeTek Africa - Codecamp Academy |
| Program | Advanced Full-Stack Software Development |
| Prepared By | Atuhaire Lucky Abigail (Scrum Master) |
| Last Updated | 2026-12-15 |
| Preparation Note | Catch-up documentation prepared on 2026-12-15, after three missed weeks, as part of following the software development methodology. The status values reflect the real state of the project at that date: items marked In Progress or Not Started are planned activities and are not reported as implemented or technically verified. Estimates, effort points and reflections are reconstructed and must be confirmed by the author. The document will be updated with the real results when the items are implemented. |

**End of Document**
