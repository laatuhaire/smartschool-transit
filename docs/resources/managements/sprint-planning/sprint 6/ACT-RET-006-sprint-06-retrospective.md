# Sprint Retrospective Meeting Minutes – Sprint 6

**Document Code:** ACT-RET-006  
**Project:** SmartSchool Transit  
**Sprint:** Sprint 6 – Browser MVP, Docker Packaging and Final Delivery  
**Retrospective Date:** 2026-12-27  
**Scrum Master / Developer:** Atuhaire Lucky Abigail  
**Product Owner:** Not assigned (individual capstone project)  
**Repository:** https://github.com/laatuhaire/smartschool-transit

---

## 1. Overall Assessment

The core browser MVP was integrated for System Administrators, Transport Administrators, Drivers and Parent/Guardians. Backend/frontend CI, local Docker Compose smoke verification and GHCR image publication are evidenced in GitHub Actions. The final manual demonstration and hosted production setup remain pending. The sprint is therefore not described as fully closed.

## 2. What Went Well

- The work was divided into issue-specific branches and pull requests with CI evidence.
- Backend authorization remains authoritative for school, role, assigned-driver and guardian/student scope.
- The administrator, driver and Parent/Guardian interfaces use real API responses instead of invented operational data.
- Dedicated driver and administrator follow-up PRs completed workflows that were not fully covered by the initial combined frontend foundation.
- The Parent/Guardian workspace was added without exposing another family's students.
- Docker Compose smoke checks verified database/container startup, backend/frontend health and the Nginx API proxy.
- GHCR publishes separate backend and frontend images tagged to exact source commits.
- Sprint 5 and Sprint 6 native GitHub child relationships were registered and verified.
- Documentation now distinguishes code/CI verification from manual browser, physical-device and production checks.

## 3. Challenges and Causes

| Challenge | Cause | Response / Learning |
|---|---|---|
| Initial frontend PR combined administrator and driver foundation | Early implementation was grouped before the issue-by-issue delivery rule was fully enforced | Follow-up administrator and driver work was split into dedicated issue branches and PRs |
| Parent issues initially had linked child references but no native hierarchy | Editing issue descriptions does not create GitHub sub-issue relationships | Native child relationships were registered and verified through GitHub |
| Planning and driver workflows exposed edge cases | Initial checks did not cover all direction, buffer, arrival-window and completion rules | Focused regression checks and issue-specific fixes were merged |
| Docker/production configuration needed multiple corrections | Local Compose and hosted container runtimes have different port, database and startup requirements | Compose smoke test, migration-on-start and explicit environment configuration were added |
| Production hosting depends on external accounts and tutor direction | Render registry credentials, Atlas setup and production database resources are not repository-only tasks | Keep #87/#89 open; wait for tutor review rather than claiming deployment |
| Manual browser and physical-device evidence is not yet captured | CI verifies tests/builds/containers but is not a human browser E2E session | Keep #86 open for the real walkthrough and recording |

## 4. Improvement Actions

| ID | Action | Owner | Target |
|---|---|---|---|
| ACT-001 | Conduct the local Docker browser walkthrough with clearly labelled demo data | Developer | 2026-12-28 |
| ACT-002 | Capture genuine screenshots or a short screen recording of supported workflows | Developer | 2026-12-30 |
| ACT-003 | Review Render/Atlas deployment approach and free-tier constraints with the tutor before creating hosted resources | Developer / Project Reviewer | 2026-12-28 |
| ACT-004 | If approved, complete protected credential setup and real production health/database/GPS read-write checks | Developer | 2026-12-30 |
| ACT-005 | Update #86/#87/#89 and final submission checklist with actual outcomes only | Developer | 2026-12-30 |

## 5. Agreements

- Continue using one implementation issue, one dedicated branch and one linked PR.
- Preserve backend/frontend separation and require the relevant GitHub Actions checks.
- Do not run local test suites on the user's Windows machine; use Docker/GitHub Actions evidence.
- Do not use destructive database resets or delete persistent volumes.
- Do not claim live GPS, maps, road routing, real-time push updates or production hosting unless genuinely implemented and verified.
- Use clearly labelled test data and never include real children's personal information in screenshots or recordings.
- Keep blocked external setup open and documented; do not close an issue merely to make the sprint appear complete.

## 6. Retrospective Summary

The strongest outcome was a working, API-connected browser MVP with separate role workspaces, CI, Docker packaging and traceable GHCR images. The key process improvements were dedicated issue branches/PRs, native GitHub hierarchy and truthful evidence boundaries. The remaining work is clearly bounded: actual demonstration capture and tutor-approved Atlas/Render production setup.

**Next priority:** demonstrate the local Docker MVP, capture the academic evidence, then follow the tutor's decision on hosted deployment.

## Document Control

| Field | Description |
|---|---|
| Document Title | Sprint Retrospective Meeting Minutes |
| Document Code | ACT-RET-006 |
| Version | 1.0 |
| Project | SmartSchool Transit |
| Prepared By | Scrum Master / Developer |
| Last Updated | 2026-12-27 |
| Status | Retrospective recorded; action items remain open |

**End of Document**
