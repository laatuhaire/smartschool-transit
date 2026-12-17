import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import authenticateToken from "../middleware/authenticateToken.js";
import {
    isLoginBlocked,
    recordFailedLogin,
    resetLoginAttempts
} from "../auth/loginAttempts.js";

const router = express.Router();

const ALLOWED_ROLES = [
    "System Administrator",
    "Transport Administrator",
    "Driver"
];

const LOGIN_ERROR = "Invalid email or password.";

router.post("/login", async (req, res) => {
    try {
        const email = typeof req.body.email === "string"
            ? req.body.email.trim().toLowerCase()
            : "";

        const password = typeof req.body.password === "string"
            ? req.body.password
            : "";

        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: "Email and password are required."
            });
        }

        if (isLoginBlocked(email)) {
            return res.status(429).json({
                success: false,
                message: "Too many failed login attempts. Try again after 15 minutes."
            });
        }

        const user = await req.models.User.findOne({
            where: { email },
            include: [{
                model: req.models.Role,
                as: "role",
                attributes: ["id", "name"]
            }]
        });

        if (!user) {
            recordFailedLogin(email);

            return res.status(401).json({
                success: false,
                message: LOGIN_ERROR
            });
        }

        const passwordMatches = await bcrypt.compare(
            password,
            user.password_hash
        );

        const accountIsActive =
            typeof user.status === "string" &&
            user.status.toLowerCase() === "active";

        const roleIsAllowed =
            user.role &&
            ALLOWED_ROLES.includes(user.role.name);

        if (!passwordMatches || !accountIsActive || !roleIsAllowed) {
            recordFailedLogin(email);

            return res.status(401).json({
                success: false,
                message: LOGIN_ERROR
            });
        }

        const secret = process.env.JWT_SECRET;

        if (!secret || secret.length < 32) {
            return res.status(500).json({
                success: false,
                message: "Authentication is not configured correctly."
            });
        }

        resetLoginAttempts(email);

        const token = jwt.sign(
            {
                id: user.id,
                role: user.role.name,
                school_id: user.school_id
            },
            secret,
            { expiresIn: "15m" }
        );

        return res.status(200).json({
            success: true,
            message: "Login successful.",
            token,
            expiresIn: "15m",
            user: {
                id: user.id,
                full_name: user.full_name,
                email: user.email,
                role: user.role.name,
                school_id: user.school_id
            }
        });
    } catch (error) {
        console.error("Login failed:", error.message);

        return res.status(500).json({
            success: false,
            message: "An error occurred while processing the login."
        });
    }
});

router.get("/me", authenticateToken, (req, res) => {
    return res.status(200).json({
        success: true,
        user: req.auth
    });
});

export default function createAuthRouter(models) {
    const authRouter = express.Router();

    authRouter.use((req, res, next) => {
        req.models = models;
        next();
    });

    authRouter.use(router);

    return authRouter;
}
