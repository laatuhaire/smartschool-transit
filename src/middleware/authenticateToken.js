import jwt from "jsonwebtoken";

const ALLOWED_ROLES = [
    "System Administrator",
    "Transport Administrator",
    "Driver"
];

export default async function authenticateToken(req, res, next) {
    const authorization = req.headers.authorization;

    if (!authorization || !authorization.startsWith("Bearer ")) {
        return res.status(401).json({
            success: false,
            message: "Authentication token is required."
        });
    }

    const secret = process.env.JWT_SECRET;

    if (!secret || secret.length < 32) {
        return res.status(500).json({
            success: false,
            message: "Authentication is not configured correctly."
        });
    }

    let decoded;

    try {
        decoded = jwt.verify(authorization.slice(7), secret);
    } catch (error) {
        return res.status(401).json({
            success: false,
            message: error.name === "TokenExpiredError"
                ? "Authentication token has expired."
                : "Invalid authentication token."
        });
    }

    if (!decoded.id || !decoded.role || !decoded.school_id) {
        return res.status(401).json({
            success: false,
            message: "Invalid authentication token."
        });
    }

    try {
        const user = await req.models.User.findByPk(decoded.id, {
            attributes: ["id", "school_id", "status"],
            include: [{
                model: req.models.Role,
                as: "role",
                attributes: ["id", "name"]
            }]
        });

        const accountIsActive =
            user &&
            typeof user.status === "string" &&
            user.status.toLowerCase() === "active";

        const roleIsValid =
            user &&
            user.role &&
            ALLOWED_ROLES.includes(user.role.name);

        const tokenMatchesAccount =
            user &&
            String(user.id) === String(decoded.id) &&
            String(user.school_id) === String(decoded.school_id) &&
            user.role &&
            user.role.name === decoded.role;

        if (!accountIsActive || !roleIsValid || !tokenMatchesAccount) {
            return res.status(401).json({
                success: false,
                message: "Your account is no longer authorised. Please log in again."
            });
        }

        req.auth = {
            id: user.id,
            role: user.role.name,
            school_id: user.school_id
        };

        return next();
    } catch (error) {
        console.error("Token authentication failed:", error.message);

        return res.status(500).json({
            success: false,
            message: "An error occurred while verifying your account."
        });
    }
}
