# Sprint Review Meeting Minutes – Sprint 6

**Document Code:** ACT-SR-006  
**Project:** SmartSchool Transit  
**Sprint:** Sprint 6 – Browser MVP, Docker Packaging and Final Delivery  
**Review Date:** 2026-12-27  
**Sprint Start:** 2026-12-22  
**Planned deployment review:** 2026-12-28 to 2026-12-30  
**Scrum Master / Developer:** Atuhaire Lucky Abigail  
**Product Owner:** Not assigned (individual capstone project)  
**Project Reviewer:** Cristian Camilo Corte Ortiz  
**Repository:** https://github.com/laatuhaire/smartschool-transit

---

## 1. Sprint Goal Evaluation

**Goal:** Deliver the role-based browser MVP for administrators, drivers and Parent/Guardians; integrate real backend APIs; verify core code and container workflows through CI; publish separate GHCR images; prepare final demonstration evidence.

**Review outcome:** The core browser MVP, API integration, local Docker Compose packaging and GHCR publication pipeline are implemented and CI-verified. The Parent/Guardian workspace was added through its own issue-specific PR. Production hosting and the final manual presentation remain pending and are not represented as complete.

## 2. Backlog Status

The Sprint 6 parent issue #66 has 17 native child issues: #75–#89, #91 and #92. As of this review:

| Status | Issues | Count |
|---|---|---:|
| Closed / completed or explicitly deferred | #75–#85, #88, #91, #92 | 14 |
| Open – final demonstration and submission | #86 | 1 |
| Open – production MongoDB Atlas setup | #87 | 1 |
| Open – Render deployment and production smoke tests | #89 | 1 |
| **Total** |  | **17** |

Issues #77 (real-time push updates) and #78 (maps/address/road routing) are closed as not planned for the current MVP, with their deferral rationale documented. They are not represented as implemented.

## 3. Product Increment Delivered

### Administrator workspace
- Role-aware administrator browser workspace connected to the backend.
- Real-data dashboard, school-scoped management and planning/trip oversight.
- Latest backend-reported GPS coordinates and freshness without claiming a live map.
- Driver safety declaration review and administrator confirmation.

### Driver workspace
- Responsive phone-browser trip workflow.
- Assigned-trip scoping, safety declaration and readiness state.
- AM pickup, PM drop-off, absence reason, incident reporting and trip completion safeguards.
- Browser geolocation during an active trip when permission is granted; no native background tracking claim.

### Parent/Guardian workspace
- Responsive family workspace.
- Authenticated guardian sees only students linked to that guardian profile.
- Pickup-point information is API-backed.
- No fabricated trip progress, notifications or map information.

### Backend and delivery
- Secure first-administrator bootstrap and protected account provisioning for all four roles.
- Backend and frontend CI workflows.
- Separate backend/frontend Dockerfiles and local Docker Compose stack.
- Separate commit-SHA-tagged GHCR backend and frontend images.
- Updated root README, API, deployment, testing and demonstration documentation.
- Native expandable GitHub hierarchy: #65 has eight Sprint 5 children; #66 has 17 Sprint 6 children.

## 4. Verification Evidence

- Administrator safety confirmation: PR #107, backend and frontend CI passed.
- Administrator dashboard overview: PR #110, backend and frontend CI passed.
- Driver handover, incident and completion workflow: PR #109, backend and frontend CI passed.
- Secure account provisioning: PR #93, backend CI passed.
- Parent/Guardian workspace: PR #138, backend tests, frontend lint/build, Docker image build and Compose smoke checks passed.
- Full-stack local Compose smoke test: PR #136, workflow run #52112393117. PostgreSQL, MongoDB, backend and frontend containers started; backend/frontend health and Nginx API proxy checks passed; shutdown preserved named volumes.
- Latest port-ready GHCR publication: workflow run #52112608031. Separate backend and frontend images were published with immutable source-SHA tags.
- Local demonstration script update: PR #144 merged; it clearly distinguishes local Docker demonstration from live hosted deployment.

CI evidence verifies code, build and container behaviour in GitHub Actions. It does not prove a manual browser E2E session, physical-phone GPS certification or production database connectivity.

## 5. Deferred and Outstanding Work

- **#86:** Actual administrator/driver/guardian browser walkthrough, screenshots or recording, and final submission evidence remain outstanding.
- **#87:** Atlas project/cluster, protected production URI and actual GPS write/read verification remain pending tutor review.
- **#89:** Render service creation, GHCR registry credential, health checks and production PostgreSQL/Atlas smoke tests remain pending tutor review on Monday, 28 December 2026.
- **#77:** Authenticated real-time push updates deferred; current refresh/polling behaviour remains.
- **#78:** Map/address/road-routing integration deferred; no map provider is configured.
- Native iOS application, native background GPS, electronic vehicle inspection and sobriety measurement are outside the delivered MVP.

## 6. Release Assessment

**Local demonstration readiness:** The local Docker Compose stack has passed automated startup, health and API-proxy smoke checks. The browser MVP is prepared for a local demonstration using clearly labelled test data.

**Production deployment:** Not completed. Render Blueprint validation and GHCR publication are preparation evidence only. Per the project owner's direction, Render and production Atlas/PostgreSQL provisioning are held for tutor review on Monday, 28 December 2026. No hosted service URL or production database success is claimed.

## 7. Review Decision

The core browser MVP and local container/image pipeline are accepted as implemented and CI-verified. Sprint 6 remains open for final presentation evidence and tutor-directed production setup. Issues #86, #87 and #89 must not be closed until their remaining acceptance criteria are genuinely satisfied or the tutor approves a documented change in scope.

## Document Control

| Field | Description |
|---|---|
| Document Title | Sprint Review Meeting Minutes |
| Document Code | ACT-SR-006 |
| Version | 1.0 |
| Project | SmartSchool Transit |
| Prepared By | Scrum Master / Developer |
| Last Updated | 2026-12-27 |
| Status | Core increment delivered; final evidence and deployment pending |

**End of Document**
