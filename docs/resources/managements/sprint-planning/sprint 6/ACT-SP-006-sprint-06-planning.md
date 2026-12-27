# Sprint Planning Meeting Minutes – Sprint 6

**Document Code:** ACT-SP-006  
**Project:** SmartSchool Transit  
**Sprint:** Sprint 6 – Browser MVP, Docker Packaging and Final Delivery  
**Planning Date:** 2026-12-22  
**Sprint Start:** 2026-12-22  
**MVP development target:** 2026-12-23  
**Deployment review window:** 2026-12-28 to 2026-12-30  
**Scrum Master / Developer:** Atuhaire Lucky Abigail  
**Product Owner:** Not assigned (individual capstone project)  
**Project Reviewer:** Cristian Camilo Corte Ortiz  
**Repository:** https://github.com/laatuhaire/smartschool-transit  
**GitHub Project:** https://github.com/users/laatuhaire/projects/2

---

## 1. Sprint Goal

Deliver a usable browser-based SmartSchool Transit MVP for System Administrators, Transport Administrators, Drivers and Parent/Guardians. Integrate the React workspaces with the existing role-protected backend APIs, verify core workflows through GitHub Actions, provide reproducible local Docker Compose startup, publish separate commit-SHA-tagged backend and frontend images to GHCR, and prepare honest demonstration and submission evidence.

Native iOS development is deferred. Optional real-time push updates and map/address/road-routing integrations are stretch work and must not delay the core MVP.

## 2. Selected Product Backlog

| Issue | Backlog item | Priority | Planned outcome |
|---|---|---|---|
| #75 | Administrator React web MVP | High | Real-data administrator workspace |
| #76 | Responsive driver React web MVP | High | Phone-width driver trip workflow |
| #77 | Optional real-time updates | Low / stretch | Defer if core delivery is at risk |
| #78 | Optional map integration | Low / stretch | Defer without a verified provider |
| #79 | Administrator workflow verification | High | API-backed workflow evidence |
| #80 | Driver workflow verification | High | Assigned-trip and safety evidence |
| #81 | Full-stack integration and CI | High | Backend/frontend CI and integration boundaries |
| #82 | Critical defect triage | High | Fix reproducible MVP/security blockers |
| #83 | Environment and security configuration | High | Explicit environment configuration and CORS |
| #84 | Docker and Compose configuration | High | Separate backend/frontend images and local stack |
| #85 | README and technical documentation | High | Accurate clean-checkout instructions |
| #86 | Demonstration and final submission | High | Repeatable demo and final evidence |
| #87 | MongoDB Atlas production setup | Medium / deployment | Production NoSQL connection and real GPS persistence |
| #88 | GHCR image publication | High | Separate SHA-tagged images |
| #89 | Render deployment | Deployment | Hosted service and production smoke verification |
| #91 | Secure user provisioning | High | One-time bootstrap and all-role account provisioning |
| #92 | Parent/Guardian browser workspace | High | Authenticated linked-family view |

**Estimation note:** No reliable measured team velocity exists for this individual project. Story-point totals are not backfilled or presented as measured productivity. The sprint is tracked by issue acceptance criteria, dedicated branches/PRs and actual CI evidence.

## 3. Task Breakdown

1. Build and integrate the administrator and driver workspaces using the shared API client.
2. Add secure first-administrator setup and staff/guardian provisioning.
3. Verify administrator, driver and guardian access boundaries and supported workflows.
4. Fix only reproducible critical defects; add regression coverage.
5. Add environment-specific configuration and secure production CORS/database settings.
6. Build backend and frontend Docker images and the local Compose stack.
7. Add GitHub Actions frontend CI and full-stack container smoke verification.
8. Publish separate SHA-tagged images to GHCR only after application checks pass.
9. Update README, API/deployment guidance, verification reports and demo materials.
10. Prepare Render/Atlas configuration for tutor review; do not create hosted resources or claim production deployment without real verification.

## 4. Definition of Done

- Every implementation issue has its own issue-specific branch and linked PR.
- The backend remains authoritative for role, school, guardian and assigned-driver access.
- Admin, driver and Parent/Guardian workspaces use real API responses; no hardcoded operational records or fake GPS.
- Backend tests, frontend lint/build and relevant Docker checks pass in GitHub Actions.
- Docker Compose starts PostgreSQL, MongoDB, backend and frontend; health checks and the frontend API proxy work.
- GHCR publishes separate backend/frontend images tagged with the exact source commit SHA.
- README, demo script, known limitations and CI evidence match the actual implementation.
- Unsupported maps, road routing, native background GPS and real-time push updates are explicitly deferred.
- Live Render/Atlas production setup is only complete after tutor approval, actual service creation and production read/write smoke tests.

## 5. Constraints and Risks

- The project is an individual capstone; there is no assigned Product Owner or additional development team.
- Only free/open-source tools and services are to be used unless the tutor explicitly approves otherwise.
- Render free-tier sleep and database persistence/expiry limits must be reviewed before use.
- Atlas credentials and registry credentials must remain in protected settings, never in Git.
- A CI build or Blueprint validation is not proof of a live deployment.
- Browser geolocation depends on user permission and is not native background tracking.
- Route estimates are straight-line estimates, not road-navigation ETAs.

## 6. Sprint Review Gate

The immediate demonstration can use the verified local Docker Compose stack. Render deployment and production Atlas/PostgreSQL verification are held for tutor review on Monday, 28 December 2026. The sprint remains open for the actual browser walkthrough, screenshots/recording and any tutor-directed deployment work.

## Document Control

| Field | Description |
|---|---|
| Document Title | Sprint Planning Meeting Minutes |
| Document Code | ACT-SP-006 |
| Version | 1.0 |
| Project | SmartSchool Transit |
| Prepared By | Scrum Master / Developer |
| Last Updated | 2026-12-27 |
| Status | Planning record updated to actual GitHub backlog and delivery constraints |

**End of Document**
