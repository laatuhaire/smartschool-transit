import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import authenticateToken from "../middleware/authenticateToken.js";
import { isLoginBlocked, recordFailedLogin, resetLoginAttempts } from "../auth/loginAttempts.js";

const router = express.Router();
const ALLOWED_ROLES = ["System Administrator", "Transport Administrator", "Driver", "Parent/Guardian"];
const REGISTERABLE_ROLES = ["Transport Administrator", "Driver", "Parent/Guardian"];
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

router.get("/schools", async (req, res) => {
    try {
        const schools = await req.models.School.findAll({ attributes: ["id", "name"], order: [["name", "ASC"]] });
        return res.json({ success: true, schools });
    } catch (error) {
        console.error("School directory failed:", error.message);
        return res.status(500).json({ success: false, message: "The school list is temporarily unavailable." });
    }
});


router.post("/register-school", async (req, res) => {
    const { school, administrator } = req.body || {};
    const latitude = school?.latitude;
    const longitude = school?.longitude;
    const radius = school?.operating_radius_km;
    if (!school || typeof school.name !== "string" || !school.name.trim() ||
        typeof latitude !== "number" || !Number.isFinite(latitude) || latitude < -90 || latitude > 90 ||
        typeof longitude !== "number" || !Number.isFinite(longitude) || longitude < -180 || longitude > 180 ||
        typeof radius !== "number" || !Number.isFinite(radius) || radius <= 0 ||
        !administrator || typeof administrator.full_name !== "string" || !administrator.full_name.trim() ||
        !validEmail(administrator.email) || !validPassword(administrator.password)) {
        return res.status(400).json({
            success: false,
            message: "Enter a school name, valid map coordinates, a positive operating radius, your full name, a valid email and a password of at least 10 characters."
        });
    }

    let transaction;
    try {
        const models = req.models;
        transaction = await models.User.sequelize.transaction();
        const email = administrator.email.trim().toLowerCase();
        const existing = await models.User.findOne({ where: { email }, transaction });
        if (existing) {
            await transaction.rollback();
            return res.status(409).json({ success: false, message: "An account with this email already exists. Please use another email or sign in." });
        }
        const role = await models.Role.findOne({ where: { name: "System Administrator" }, transaction });
        if (!role) {
            await transaction.rollback();
            return res.status(500).json({ success: false, message: "System Administrator role is not configured." });
        }
        const now = new Date();
        const createdSchool = await models.School.create({
            name: school.name.trim(),
            latitude,
            longitude,
            operating_radius_km: radius,
            created_at: now,
            updated_at: now
        }, { transaction });
        const user = await models.User.create({
            school_id: createdSchool.id,
            role_id: role.id,
            full_name: administrator.full_name.trim(),
            email,
            password_hash: await bcrypt.hash(administrator.password, 12),
            status: "active",
            created_at: now,
            updated_at: now
        }, { transaction });
        await transaction.commit();
        return res.status(201).json({
            success: true,
            message: "Your school and System Administrator account have been created. You can now sign in.",
            school: { id: createdSchool.id, name: createdSchool.name },
            administrator: { id: user.id, full_name: user.full_name, email: user.email, role: "System Administrator" }
        });
    } catch (error) {
        if (transaction && !transaction.finished) await transaction.rollback();
        if (error.name === "SequelizeUniqueConstraintError") {
            return res.status(409).json({ success: false, message: "An account with this email already exists." });
        }
        console.error("School registration failed:", error.message);
        return res.status(500).json({ success: false, message: "The school could not be registered. Please try again." });
    }
});

router.post("/register", async (req, res) => {
    const {
        full_name, email, password, role, school_id,
        child_full_name, child_class_name, guardian_phone, relationship,
        licence_number, licence_expiry
    } = req.body || {};

    if (role === "System Administrator") {
        return res.status(403).json({
            success: false,
            message: "System Administrator accounts have platform-wide privileges and must be provisioned through the secure administrator setup process."
        });
    }
    if (typeof full_name !== "string" || !full_name.trim() || !validEmail(email) ||
        !validPassword(password) || !REGISTERABLE_ROLES.includes(role) ||
        !Number.isInteger(Number(school_id)) || Number(school_id) < 1) {
        return res.status(400).json({ success: false, message: "Enter your name, a valid email, a password of at least 10 characters, a supported role and your school." });
    }

    let transaction;
    try {
        const models = req.models;
        transaction = await models.User.sequelize.transaction();
        const emailAddress = email.trim().toLowerCase();
        const duplicate = await models.User.findOne({ where: { email: emailAddress }, transaction });
        if (duplicate) {
            await transaction.rollback();
            return res.status(409).json({ success: false, message: "An account with this email already exists. Please sign in instead." });
        }

        const school = await models.School.findByPk(Number(school_id), { transaction });
        if (!school) {
            await transaction.rollback();
            return res.status(404).json({ success: false, message: "The selected school could not be found." });
        }
        const roleRecord = await models.Role.findOne({ where: { name: role }, transaction });
        if (!roleRecord) {
            await transaction.rollback();
            return res.status(500).json({ success: false, message: "The selected account role is not configured." });
        }

        if (role === "Driver" &&
            (typeof licence_number !== "string" || !licence_number.trim() || !validDate(licence_expiry))) {
            await transaction.rollback();
            return res.status(400).json({ success: false, message: "Driver registration requires a licence number and valid expiry date." });
        }

        let guardian = null;
        let linkedStudent = null;
        if (role === "Parent/Guardian") {
            if (typeof child_full_name !== "string" || !child_full_name.trim() ||
                typeof child_class_name !== "string" || !child_class_name.trim() ||
                typeof guardian_phone !== "string" || !guardian_phone.trim() ||
                typeof relationship !== "string" || !relationship.trim()) {
                await transaction.rollback();
                return res.status(400).json({
                    success: false,
                    message: "Enter your child's full name and class, your phone number, and your relationship to the child."
                });
            }

            const schoolStudents = await models.Student.findAll({
                where: { school_id: school.id, class_name: child_class_name.trim(), status: "active" },
                transaction
            });
            const matchingStudents = schoolStudents.filter(student =>
                String(student.full_name || "").trim().toLocaleLowerCase() === child_full_name.trim().toLocaleLowerCase()
            );

            if (matchingStudents.length === 0) {
                await transaction.rollback();
                return res.status(404).json({
                    success: false,
                    message: "We couldn't match that child to an active student in the selected school. Check the child's name and class, or contact the school."
                });
            }
            if (matchingStudents.length > 1) {
                await transaction.rollback();
                return res.status(409).json({
                    success: false,
                    message: "More than one student matches those details. Please contact the school to confirm the correct student record."
                });
            }
            linkedStudent = matchingStudents[0];

            const guardianRecords = await models.Guardian.findAll({
                where: { school_id: school.id, phone: guardian_phone.trim() },
                transaction
            });
            const matchingGuardians = guardianRecords.filter(guardianRecord =>
                String(guardianRecord.full_name || "").trim().toLocaleLowerCase() === full_name.trim().toLocaleLowerCase()
            );

            if (matchingGuardians.length > 1) {
                await transaction.rollback();
                return res.status(409).json({
                    success: false,
                    message: "More than one guardian record matches those details. Please contact the school so the records can be checked."
                });
            }

            guardian = matchingGuardians[0] || null;
            if (guardian?.user_id) {
                await transaction.rollback();
                return res.status(409).json({
                    success: false,
                    message: "A login is already connected to this guardian record. Please sign in or contact the school for help."
                });
            }

            if (!guardian) {
                guardian = await models.Guardian.create({
                    school_id: school.id,
                    full_name: full_name.trim(),
                    phone: guardian_phone.trim(),
                    created_at: new Date(),
                    updated_at: new Date()
                }, { transaction });
            }

            const existingLink = await models.StudentGuardian.findOne({
                where: { student_id: linkedStudent.id, guardian_id: guardian.id },
                transaction
            });
            if (!existingLink) {
                await models.StudentGuardian.create({
                    student_id: linkedStudent.id,
                    guardian_id: guardian.id,
                    relationship: relationship.trim(),
                    is_primary: false
                }, { transaction });
            }
        }

        const now = new Date();
        const user = await models.User.create({
            school_id: school.id,
            role_id: roleRecord.id,
            full_name: full_name.trim(),
            email: emailAddress,
            password_hash: await bcrypt.hash(password, 12),
            status: "pending",
            created_at: now,
            updated_at: now
        }, { transaction });

        let driver = null;
        if (role === "Driver") {
            driver = await models.Driver.create({
                user_id: user.id,
                licence_number: licence_number.trim(),
                licence_expiry,
                verification_status: "pending",
                created_at: now,
                updated_at: now
            }, { transaction });
        }
        if (guardian) await guardian.update({ user_id: user.id, updated_at: now }, { transaction });

        await transaction.commit();
        return res.status(202).json({
            success: true,
            message: "Registration submitted. Your school's System Administrator must approve the account before you can sign in.",
            account_status: "pending",
            user: { id: user.id, full_name: user.full_name, email: user.email, role, school_id: user.school_id },
            school: { id: school.id, name: school.name },
            ...(driver ? { driver_profile_id: driver.id } : {}),
            ...(guardian ? { guardian_linked: true } : {})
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
