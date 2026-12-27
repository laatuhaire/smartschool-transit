# Sprint Review Meeting Minutes – Sprint 5

**Document Code:** ACT-SR-005  
**Project:** SmartSchool Transit  
**Sprint:** Sprint 5 – Route Planning Engine and Trip Lifecycle Verification  
**Review Date:** 2026-12-27 (final outcome update)  
**Planned Sprint:** 2026-12-14 to 2026-12-18  
**Scrum Master / Developer:** Atuhaire Lucky Abigail  
**Product Owner:** Not assigned (individual capstone project)  
**Project Reviewer:** Cristian Camilo Corte Ortiz  
**Repository:** https://github.com/laatuhaire/smartschool-transit

---

## 1. Sprint Goal Evaluation

The sprint goal was to verify and close gaps in the route-planning engine and trip lifecycle: ride-limit pre-check, deterministic grouping, capacity-aware vehicle assignment, stop sequencing, planning approval, driver safety and stop outcomes, incident handling, reporting integration and CI coverage.

**Outcome:** All eight Sprint 5 child issues (#67–#74) are closed. Each has its own issue-specific branch and merged pull request. Backend and frontend GitHub Actions checks passed for the respective PRs. Sprint 5's native parent/child relationship is verified: parent #65 contains exactly #67–#74.

## 2. Sprint Backlog Review

| Issue | Backlog item | Status | Delivery |
|---|---|---|---|
| #67 | Ride-limit pre-check and documented exceptions | Done with limitation recorded | PR #97 |
| #68 | Deterministic student grouping | Done | PR #98 |
| #69 | Capacity-aware vehicle assignment | Done | PR #99 |
| #70 | Stop sequencing and ride-time validation | Done | PR #100 |
| #71 | Plan generation, approval and trip creation | Done | PR #101 |
| #72 | Trip lifecycle and safety checks | Done | PR #103 |
| #73 | Incident handling and reporting integration | Done | PR #104 |
| #74 | Planning/trip tests and CI evidence | Done | PR #106 |

Story-point estimates in the original planning document are retained as planning estimates, not measured velocity or independently verified hours.

## 3. Delivered Increment

- Ride-limit pre-check reports students whose direct straight-line travel estimate exceeds the configured limit. The lack of persisted administrator exception records is explicitly documented.
- Grouping is deterministic for the same eligible students, pickup points and settings.
- Vehicle assignment respects active vehicle capacity and reports shortfalls rather than silently dropping students.
- Morning collection starts at the farthest pickup and progresses toward school; afternoon drop-off follows the approved school-outward order.
- Configured planning buffer and dwell settings affect route and ride-time estimates.
- Arrival-window and per-student ride-limit violations are exposed.
- Invalid coordinates and planning settings are rejected.
- Plan approval is transactional and duplicate trip creation is rejected.
- Driver safety declaration and administrator confirmation are separate; start readiness is server-authoritative.
- AM pickup, PM drop-off, absence reasons, incident reporting/resolution and completion safeguards are covered.
- Existing Sprint 4 reports/audit endpoints are reused rather than duplicated.
- Focused test and CI evidence is recorded in docs/testing/sprint-5-verification-and-ci-evidence.md.

## 4. Verification Evidence

| Issue | Branch | Merged PR |
|---|---|---:|
| #67 | feat/SST-S5-01-01-ride-limit-precheck | #97 |
| #68 | feat/SST-S5-01-02-deterministic-student-grouping | #98 |
| #69 | feat/SST-S5-01-03-capacity-aware-vehicle-assignment | #99 |
| #70 | feat/SST-S5-01-04-stop-sequencing-ride-time | #100 |
| #71 | feat/SST-S5-01-05-transactional-plan-approval | #101 |
| #72 | feat/SST-S5-01-06-trip-safety-and-handover | #103 |
| #73 | feat/SST-S5-01-07-incident-audit-and-reporting | #104 |
| #74 | docs/SST-S5-01-08-verification-and-ci-evidence | #106 |

All listed PRs are merged. Their backend/frontend CI outcomes are recorded in the child issues and Sprint 5 evidence report.

## 5. Known Limitations

- Travel distances and times are straight-line estimates, not road-network routing or navigation ETAs.
- Administrator exception records are not persisted as a complete workflow.
- No automated browser E2E or physical-device GPS certification is claimed.
- No map provider, address search, road routing, electronic vehicle inspection or sobriety measurement is implemented.
- Mocked model tests are not represented as production database integration tests.

These limitations do not invalidate the completed Sprint 5 backend verification scope; they remain documented for the MVP and tutor review.

## 6. Sprint Review Decision

**Sprint 5 is complete.** All eight child issues are closed, issue-specific PRs are merged, CI evidence is recorded and the native expandable child list is verified under #65. No Sprint 5 child issue remains open.

## Document Control

| Field | Description |
|---|---|
| Document Title | Sprint Review Meeting Minutes |
| Document Code | ACT-SR-005 |
| Version | 2.0 |
| Project | SmartSchool Transit |
| Prepared By | Scrum Master / Developer |
| Last Updated | 2026-12-27 |
| Status | Sprint complete; known limitations documented |

**End of Document**
