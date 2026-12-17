# Role-Based Access and School Data Isolation

## Purpose

SmartSchool Transit uses JWT authentication, role-based authorization and school-level data isolation.

## Available roles

- System Administrator
- Transport Administrator
- Driver
- Parent/Guardian

Parent/Guardian accounts are not currently permitted to log in through the implemented authentication endpoint.

## Authorization middleware

The following reusable middleware is available:

- `src/middleware/authorizeRoles.js`
- `src/middleware/enforceSchoolScope.js`
- `src/middleware/authenticateToken.js`

## Applying protection to routes

Protected routes must authenticate the request before checking its role and school scope.

Example:

    import authenticateToken from "../middleware/authenticateToken.js";
    import { authorizeRoles } from "../middleware/authorizeRoles.js";
    import enforceSchoolScope from "../middleware/enforceSchoolScope.js";

    router.get(
        "/",
        authenticateToken,
        authorizeRoles("Transport Administrator"),
        enforceSchoolScope,
        controller
    );

The allowed roles must be selected according to the operation being implemented. Do not assume every role can access every endpoint.

## School data isolation

For Transport Administrators and Drivers, `enforceSchoolScope` assigns the authenticated user's school ID to `req.schoolId`.

Controllers must use this trusted value in their database queries.

Example:

    const students = await Student.findAll({
        where: {
            school_id: req.schoolId
        }
    });

Controllers must not use a school ID supplied by the request body, query string or URL as the authority for school access.

The middleware rejects conflicting school IDs supplied in these locations.

## System Administrator access

System Administrators are allowed to operate across schools.

For this role, the middleware sets:

- `req.isGlobalAdmin` to `true`
- `req.schoolId` to `null`

System Administrator controllers must explicitly select the intended school when performing school-specific operations.

## Error responses

- HTTP 401: Authentication is missing or invalid.
- HTTP 403: The authenticated user does not have permission or attempts to access another school's data.

## Testing

Automated authorization tests are in `tests/authorization.test.js`.

They cover unauthenticated requests, role restrictions, school scope assignment, cross-school access rejection, System Administrator access and accounts without an assigned school.

## Implementation note

Every new protected API route must apply the appropriate authentication, role and school-scope middleware. Database queries must enforce the school scope; middleware checks alone do not filter database records.
