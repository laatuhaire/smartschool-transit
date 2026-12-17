const SYSTEM_ADMIN_ROLE = "System Administrator";

export default function enforceSchoolScope(req, res, next) {
    if (!req.auth) {
        return res.status(401).json({
            success: false,
            message: "Authentication is required."
        });
    }

    if (req.auth.role === SYSTEM_ADMIN_ROLE) {
        req.isGlobalAdmin = true;
        req.schoolId = null;
        return next();
    }

    const authenticatedSchoolId = req.auth.school_id;

    if (
        authenticatedSchoolId === undefined ||
        authenticatedSchoolId === null ||
        authenticatedSchoolId === ""
    ) {
        return res.status(403).json({
            success: false,
            message: "Your account is not associated with a school."
        });
    }

    const requestedSchoolIds = [
        req.params?.school_id,
        req.params?.schoolId,
        req.query?.school_id,
        req.query?.schoolId,
        req.body?.school_id,
        req.body?.schoolId
    ].filter(value => value !== undefined && value !== null && value !== "");

    const hasCrossSchoolRequest = requestedSchoolIds.some(
        schoolId => String(schoolId) !== String(authenticatedSchoolId)
    );

    if (hasCrossSchoolRequest) {
        return res.status(403).json({
            success: false,
            message: "You cannot access data belonging to another school."
        });
    }

    req.isGlobalAdmin = false;
    req.schoolId = authenticatedSchoolId;

    return next();
}
