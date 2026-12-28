import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import authenticateToken from "../middleware/authenticateToken.js";
import { isLoginBlocked, recordFailedLogin, resetLoginAttempts } from "../auth/loginAttempts.js";

const router = express.Router();
const ALLOWED_ROLES = ["System Administrator", "Transport Administrator", "Driver", "Parent/Guardian"];
const SELF_REGISTERABLE_ROLES = ["Transport Administrator", "Driver", "Parent/Guardian"];
const LOGIN_ERROR = "Invalid email or password.";

function validEmail(value) {
    return typeof value === "string" && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}
function validPassword(value) {
    return typeof value === "string" && value.length >= 10;
}
function validDate(value) {
    return typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value) &&
        !Number.isNaN(Date.parse(value + "T00:00:00.000Z")) &&
        new Date(value + "T00:00:00.000Z").toISOString().slice(0, 10) === value;
}
function validCoordinates(latitude, longitude, radius) {
    return Number.isFinite(Number(latitude)) && Number(latitude) >= -90 && Number(latitude) <= 90 &&
        Number.isFinite(Number(longitude)) && Number(longitude) >= -180 && Number(longitude) <= 180 &&
        Number.isFinite(Number(radius)) && Number(radius) > 0;
}

router.get("/schools", async (req, res) => {
    try {
        const schools = await req.models.School.findAll({ attributes: ["id", "name"], order: [["name", "ASC"]] });
        return res.json({ success: true, schools });
    } catch (error) {
        console.error("School directory failed:", error.message);
        return res.status(500).json({ success: false, message: "The school list is temporarily unavailable." });
    }
});

router.post("/register", async (req, res) => {
    const { full_name, email, password, role, school_id, school_name, school_latitude,
        school_longitude, operating_radius_km, guardian_id, guardian_phone,
        licence_number, licence_expiry } = req.body || {};

    if (typeof full_name !== "string" || !full_name.trim() || !validEmail(email) ||
        !validPassword(password) || !ALLOWED_ROLES.includes(role)) {
        return res.status(400).json({ success: false, message: "Enter your full name, a valid email, a password of at least 10 characters and a supported role." });
    }

    const emailAddress = email.trim().toLowerCase();
    let transaction;
    try {
        const models = req.models;
        transaction = await models.User.sequelize.transaction();
        const duplicate = await models.User.findOne({ where: { email: emailAddress }, transaction });
        if (duplicate) {
            await transaction.rollback();
            return res.status(409).json({ success: false, message: "An account with this email already exists. Please sign in instead." });
        }
        const roleRecord = await models.Role.findOne({ where: { name: role }, transaction });
        if (!roleRecord) {
            await transaction.rollback();
            return res.status(500).json({ success: false, message: "The selected account role is not configured." });
        }

        const now = new Date();
        let school;
        let accountStatus = "pending";
        let guardian = null;
        let driver = null;

        if (role === "System Administrator") {
            if (typeof school_name !== "string" || !school_name.trim() ||
                !validCoordinates(school_latitude, school_longitude, operating_radius_km)) {
                await transaction.rollback();
                return res.status(400).json({ success: false, message: "To register a school administrator, provide the school name, verified school coordinates and operating radius." });
            }
            school = await models.School.create({
                name: school_name.trim(), latitude: Number(school_latitude), longitude: Number(school_longitude),
                operating_radius_km: Number(operating_radius_km), created_at: now, updated_at: now
            }, { transaction });
            accountStatus = "active";
        } else {
            if (!SELF_REGISTERABLE_ROLES.includes(role) ||
                !Number.isInteger(Number(school_id)) || Number(school_id) < 1) {
                await transaction.rollback();
                return res.status(400).json({ success: false, message: "Choose a valid school and account role." });
            }
            school = await models.School.findByPk(Number(school_id), { transaction });
            if (!school) {
                await transaction.rollback();
                return res.status(404).json({ success: false, message: "The selected school could not be found." });
            }
            if (role === "Driver" && (typeof licence_number !== "string" || !licence_number.trim() || !validDate(licence_expiry))) {
                await transaction.rollback();
                return res.status(400).json({ success: false, message: "Driver registration requires a licence number and valid expiry date." });
            }
            if (role === "Parent/Guardian") {
                if (!Number.isInteger(Number(guardian_id)) || Number(guardian_id) < 1 ||
                    typeof guardian_phone !== "string" || !guardian_phone.trim()) {
                    await transaction.rollback();
                    return res.status(400).json({ success: false, message: "Parent registration requires the guardian record ID and phone number recorded by the school." });
                }
                guardian = await models.Guardian.findOne({
                    where: { id: Number(guardian_id), school_id: school.id, user_id: null, phone: guardian_phone.trim() },
                    transaction
                });
                if (!guardian) {
                    await transaction.rollback();
                    return res.status(404).json({ success: false, message: "The guardian record could not be verified. Check the ID and phone number with the school." });
                }
            }
        }

        const user = await models.User.create({
            school_id: school.id, role_id: roleRecord.id, full_name: full_name.trim(),
            email: emailAddress, password_hash: await bcrypt.hash(password, 12),
            status: accountStatus, created_at: now, updated_at: now
        }, { transaction });

        if (role === "Driver") {
            driver = await models.Driver.create({
                user_id: user.id, licence_number: licence_number.trim(), licence_expiry,
                verification_status: "pending", created_at: now, updated_at: now
            }, { transaction });
        }
        if (guardian) await guardian.update({ user_id: user.id, updated_at: now }, { transaction });

        await transaction.commit();
        return res.status(role === "System Administrator" ? 201 : 202).json({
            success: true,
            message: role === "System Administrator"
                ? "School and System Administrator account created. You can sign in now."
                : "Registration submitted. Your school administrator must approve the account before you can sign in.",
            account_status: accountStatus,
            user: { id: user.id, full_name: user.full_name, email: user.email, role, school_id: user.school_id },
            school: { id: school.id, name: school.name },
            ...(driver ? { driver_profile_id: driver.id } : {}),
            ...(guardian ? { guardian_id: guardian.id } : {})
        });
    } catch (error) {
        if (transaction && !transaction.finished) await transaction.rollback();
        if (error.name === "SequelizeUniqueConstraintError") {
            return res.status(409).json({ success: false, message: "An account or linked guardian already exists." });
        }
        console.error("Public registration failed:", error.message);
        return res.status(500).json({ success: false, message: "Registration could not be completed. Please try again or contact the school." });
    }
});

router.post("/login", async (req, res) => {
    try {
        const email = typeof req.body.email === "string" ? req.body.email.trim().toLowerCase() : "";
        const password = typeof req.body.password === "string" ? req.body.password : "";
        if (!email || !password) return res.status(400).json({ success: false, message: "Email and password are required." });
        if (isLoginBlocked(email)) return res.status(429).json({ success: false, message: "Too many failed login attempts. Try again after 15 minutes." });

        const user = await req.models.User.findOne({
            where: { email },
            include: [{ model: req.models.Role, as: "role", attributes: ["id", "name"] }]
        });
        if (!user) {
            recordFailedLogin(email);
            return res.status(401).json({ success: false, message: LOGIN_ERROR });
        }
        const passwordMatches = await bcrypt.compare(password, user.password_hash);
        if (!passwordMatches) {
            recordFailedLogin(email);
            return res.status(401).json({ success: false, message: LOGIN_ERROR });
        }
        if (user.status !== "active") {
            return res.status(403).json({
                success: false,
                message: user.status === "pending"
                    ? "Your account is awaiting approval from your school's System Administrator."
                    : "This account is not active. Please contact your school administrator."
            });
        }
        if (!user.role || !ALLOWED_ROLES.includes(user.role.name)) {
            recordFailedLogin(email);
            return res.status(401).json({ success: false, message: LOGIN_ERROR });
        }
        if (user.role.name === "Parent/Guardian") {
            const guardian = await req.models.Guardian.findOne({ where: { user_id: user.id, school_id: user.school_id } });
            if (!guardian) {
                recordFailedLogin(email);
                return res.status(401).json({ success: false, message: LOGIN_ERROR });
            }
        }
        const secret = process.env.JWT_SECRET;
        if (!secret || secret.length < 32) {
            return res.status(500).json({ success: false, message: "Authentication is not configured correctly." });
        }
        resetLoginAttempts(email);
        const token = jwt.sign(
            { id: user.id, role: user.role.name, school_id: user.school_id },
            secret,
            { expiresIn: "60m" }
        );
        return res.status(200).json({
            success: true, message: "Login successful.", token, expiresIn: "60m",
            user: { id: user.id, full_name: user.full_name, email: user.email, role: user.role.name, school_id: user.school_id }
        });
    } catch (error) {
        console.error("Login failed:", error.message);
        return res.status(500).json({ success: false, message: "An error occurred while processing the login." });
    }
});

router.get("/me", authenticateToken, (req, res) => res.status(200).json({ success: true, user: req.auth }));

export default function createAuthRouter(models) {
    const authRouter = express.Router();
    authRouter.use((req, res, next) => { req.models = models; next(); });
    authRouter.use(router);
    return authRouter;
}
