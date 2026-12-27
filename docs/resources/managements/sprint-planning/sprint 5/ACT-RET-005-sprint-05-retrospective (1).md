# Sprint Retrospective Meeting Minutes – Sprint 5

**Document Code:** ACT-RET-005  
**Project:** SmartSchool Transit  
**Sprint:** Sprint 5 – Route Planning Engine and Trip Lifecycle Verification  
**Retrospective Date:** 2026-12-27 (final outcome update)  
**Planned Sprint:** 2026-12-14 to 2026-12-18  
**Scrum Master / Developer:** Atuhaire Lucky Abigail  
**Product Owner:** Not assigned (individual capstone project)  
**Repository:** https://github.com/laatuhaire/smartschool-transit

---

## 1. Overall Assessment

Sprint 5 completed its eight verification and gap-closure issues (#67–#74). Each issue was delivered through its own branch and merged PR with backend/frontend CI evidence. The work improved the reliability of route planning, vehicle allocation, plan approval, trip safety, incident handling and regression coverage.

The sprint estimates remain planning estimates; no measured team velocity is claimed for this individual project.

## 2. What Went Well

- The eight backlog items were broken into independently reviewable issue branches and PRs.
- CI checks were used as the merge gate rather than relying on unrecorded local test runs.
- Existing Sprint 4 implementation was inspected before adding duplicate modules.
- Regression work focused on real business rules and invalid-input cases.
- PR #100 exposed and corrected AM/PM route sequencing, planning-buffer, arrival-window and coordinate/settings validation gaps.
- Transactional approval and server-authoritative trip completion strengthened data integrity and safety.
- The final verification report records tested areas and limitations.

## 3. Challenges and Learning

| Challenge | Learning |
|---|---|
| Some route and ride-time rules were not fully reflected in the first implementation | Test business rules with realistic AM/PM and boundary cases, not only happy paths |
| Estimates could be mistaken for road travel times | Label straight-line calculations explicitly and never imply road routing |
| Administrator exception persistence is not fully implemented | Record the limitation and avoid exposing a misleading completed workflow |
| Mocked model tests do not prove production database behaviour | Keep unit/route CI evidence separate from real database integration checks |
| Physical GPS and browser behaviour vary by device | Do not claim background tracking or physical-device certification without a real test |
| Sprint documents and issue hierarchy can drift from GitHub | Verify native parent/child relationships and update review records against actual merged PRs |

## 4. Improvement Actions

| ID | Action | Owner | Follow-up |
|---|---|---|---|
| ACT-001 | Keep one implementation issue, one dedicated branch and one linked PR | Developer | Continue in Sprint 6 |
| ACT-002 | Preserve backend and frontend CI checks for every relevant PR | Developer | Continue in Sprint 6 |
| ACT-003 | Keep estimates, validation rules and limitations visible in issue descriptions and API documentation | Developer | Continue in Sprint 6 |
| ACT-004 | Distinguish code/CI verification from browser, device and production checks | Developer | Applied to Sprint 6 evidence |
| ACT-005 | Verify GitHub native sub-issue relationships rather than relying on markdown links | Developer | Completed for #65 and #66 |

## 5. Agreements

- Do not close an issue until its acceptance criteria, branch/PR and CI evidence are verified.
- Avoid duplicating features already delivered in earlier sprints.
- Keep straight-line estimates distinct from road navigation.
- Do not introduce fake GPS, simulated operational activity or unsupported safety claims.
- Use Docker/GitHub Actions for automated verification; do not require local Windows test-suite runs.
- Preserve persistent data and avoid destructive database/volume commands.
- Carry documented limitations into the Sprint 6 browser MVP and final demonstration.

## 6. Retrospective Summary

The sprint delivered a stronger and more deterministic planning and trip lifecycle backend. The most useful process improvement was verifying the actual user/business rules and correcting gaps through small issue-specific PRs with CI. The next sprint's priority is a usable browser interface integrated with these APIs, followed by container and demonstration evidence.

## Document Control

| Field | Description |
|---|---|
| Document Title | Sprint Retrospective Meeting Minutes |
| Document Code | ACT-RET-005 |
| Version | 2.0 |
| Project | SmartSchool Transit |
| Prepared By | Scrum Master / Developer |
| Last Updated | 2026-12-27 |
| Status | Retrospective updated to actual Sprint 5 outcome |

**End of Document**
