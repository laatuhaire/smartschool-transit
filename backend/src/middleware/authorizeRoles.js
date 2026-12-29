const ALLOWED_ROLES = [
    "System Administrator",
    "Transport Administrator",
    "Driver",
    "Parent/Guardian"
];

export function authorizeRoles(...allowedRoles) {
    return function (req, res, next) {
        if (!req.auth) {
            return res.status(401).json({
                success: false,
                message: "Authentication is required."
            });
        }
        if (!ALLOWED_ROLES.includes(req.auth.role)) {
            return res.status(403).json({
                success: false,
                message: "Your account does not have a recognised role."
            });
        }
        if (!allowedRoles.includes(req.auth.role)) {
            return res.status(403).json({
                success: false,
                message: "You do not have permission to perform this action."
            });
        }
        return next();
    };
}
