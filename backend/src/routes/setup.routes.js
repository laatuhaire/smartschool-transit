import express from "express";
import bcrypt from "bcryptjs";
import authenticateToken from "../middleware/authenticateToken.js";
import { authorizeRoles } from "../middleware/authorizeRoles.js";
import enforceSchoolScope from "../middleware/enforceSchoolScope.js";

const router = express.Router();
const SYSTEM_ADMIN = "System Administrator";
const STAFF_ROLES = ["Transport Administrator", "Driver", "Parent/Guardian"];

function validEmail(value) {
    return typeof value === "string" &&
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

function validPassword(value) {
    return typeof value === "string" && value.length >= 10;
}

function validCoordinates(latitude, longitude, radius) {
    return typeof latitude === "number" && Number.isFinite(latitude) &&
        latitude >= -90 && latitude <= 90 &&
        typeof longitude === "number" && Number.isFinite(longitude) &&
        longitude >= -180 && longitude <= 180 &&
        typeof radius === "number" && Number.isFinite(radius) && radius > 0;
}

function validDate(value) {
    return typeof value === "string" &&
        /^\d{4}-\d{2}-\d{2}$/.test(value) &&
        !Number.isNaN(Date.parse(value + "T00:00:00.000Z")) &&
        new Date(value + "T00:00:00.000Z").toISOString().slice(0, 10) === value;
}

async function systemAdminRole(models, transaction) {
    return models.Role.findOne({
        where: { name: SYSTEM_ADMIN },
        transaction,
        ...(transaction ? { lock: transaction.LOCK.UPDATE } : {})
    });
}

async function setupRequired(models) {
    const role = await systemAdminRole(models);
    if (!role) throw new Error("System Administrator role is missing. Run the role seeder first.");
    const count = await models.User.count({ where: { role_id: role.id } });
    return count === 0;
}

router.get("/status", async (req, res) => {
    try {
        const required = await setupRequired(req.models);
        return res.json({ success: true, setup_required: required });
    } catch (error) {
        console.error("Setup status failed:", error.message);
        return res.status(500).json({ success: false, message: "Unable to check setup status." });
    }
});

router.post("/initial", async (req, res) => {
    const { school, administrator } = req.body || {};
    if (!school || !administrator ||
        typeof school.name !== "string" || !school.name.trim() ||
        !validCoordinates(school.latitude, school.longitude, school.operating_radius_km) ||
        typeof administrator.full_name !== "string" || !administrator.full_name.trim() ||
        !validEmail(administrator.email) || !validPassword(administrator.password)) {
        return res.status(400).json({
            success: false,
            message: "Provide valid school details, administrator details, and a password of at least 10 characters."
        });
    }

    let transaction;
    try {
        const models = req.models;
        transaction = await models.User.sequelize.transaction();
        if (!(await setupRequired(models))) {
            await transaction.rollback();
            return res.status(409).json({ success: false, message: "Initial setup has already been completed." });
        }

        const role = await systemAdminRole(models, transaction);
        if (!role) {
            await transaction.rollback();
            return res.status(500).json({ success: false, message: "System Administrator role is not configured." });
        }

        const email = administrator.email.trim().toLowerCase();
        const existing = await models.User.findOne({ where: { email }, transaction });
        if (existing) {
            await transaction.rollback();
            return res.status(409).json({ success: false, message: "An account with this email already exists." });
        }

        const now = new Date();
        const createdSchool = await models.School.create({
            name: school.name.trim(),
            latitude: Number(school.latitude),
            longitude: Number(school.longitude),
            operating_radius_km: Number(school.operating_radius_km),
            created_at: now,
            updated_at: now
        }, { transaction });

        const password_hash = await bcrypt.hash(administrator.password, 12);
        const user = await models.User.create({
            school_id: createdSchool.id,
            role_id: role.id,
            full_name: administrator.full_name.trim(),
            email,
            password_hash,
            status: "active",
            created_at: now,
            updated_at: now
        }, { transaction });

        await transaction.commit();
        return res.status(201).json({
            success: true,
            message: "School and first System Administrator created. You can now sign in.",
            school: { id: createdSchool.id, name: createdSchool.name },
            administrator: { id: user.id, full_name: user.full_name, email: user.email, role: SYSTEM_ADMIN }
        });
    } catch (error) {
        if (transaction && !transaction.finished) await transaction.rollback();
        if (error.name === "SequelizeUniqueConstraintError") {
            return res.status(409).json({ success: false, message: "The email or school details already exist." });
        }
        console.error("Initial setup failed:", error.message);
        return res.status(500).json({ success: false, message: "Initial setup could not be completed." });
    }
});

router.post("/users", authenticateToken, authorizeRoles(SYSTEM_ADMIN, "Transport Administrator"), enforceSchoolScope, async (req, res) => {
    const { full_name, email, password, role, guardian_id, licence_number, licence_expiry, verification_status } = req.body || {};
    if (typeof full_name !== "string" || !full_name.trim() ||
        !validEmail(email) || !validPassword(password) || !STAFF_ROLES.includes(role)) {
        return res.status(400).json({
            success: false,
            message: "Provide a name, valid email, password of at least 10 characters and a supported role."
        });
    }
    if (
        req.auth.role !== SYSTEM_ADMIN &&
        role !== "Parent/Guardian"
    ) {
        return res.status(403).json({
            success: false,
            message: "Transport Administrators can only create Parent/Guardian accounts for their own school."
        });
    }

    if (role === "Driver" && (
        typeof licence_number !== "string" || !licence_number.trim() ||
        typeof licence_expiry !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(licence_expiry) ||
        typeof verification_status !== "string" || !verification_status.trim()
    )) {
        return res.status(400).json({ success: false, message: "Driver licence number, expiry date and verification status are required." });
    }
    if (role === "Parent/Guardian" && (!Number.isInteger(Number(guardian_id)) || Number(guardian_id) <= 0)) {
        return res.status(400).json({ success: false, message: "A valid existing guardian_id is required." });
    }

    let transaction;
    try {
        const models = req.models;
        transaction = await models.User.sequelize.transaction();
        const emailAddress = email.trim().toLowerCase();
        const duplicate = await models.User.findOne({ where: { email: emailAddress }, transaction });
        if (duplicate) {
            await transaction.rollback();
            return res.status(409).json({ success: false, message: "An account with this email already exists." });
        }

        const roleRecord = await models.Role.findOne({ where: { name: role }, transaction });
        if (!roleRecord) {
            await transaction.rollback();
            return res.status(500).json({ success: false, message: "The requested role is not configured." });
        }

        const schoolId = req.auth.school_id;
        let guardian = null;
        if (role === "Parent/Guardian") {
            guardian = await models.Guardian.findOne({
                where: { id: Number(guardian_id), school_id: schoolId, user_id: null },
                transaction
            });
            if (!guardian) {
                await transaction.rollback();
                return res.status(404).json({ success: false, message: "An unlinked guardian record for this school was not found." });
            }
        }

        const now = new Date();
        const user = await models.User.create({
            school_id: schoolId,
            role_id: roleRecord.id,
            full_name: full_name.trim(),
            email: emailAddress,
            password_hash: await bcrypt.hash(password, 12),
            status: "active",
            created_at: now,
            updated_at: now
        }, { transaction });

        let driver = null;
        if (role === "Driver") {
            driver = await models.Driver.create({
                user_id: user.id,
                licence_number: licence_number.trim(),
                licence_expiry,
                verification_status: verification_status.trim(),
                created_at: now,
                updated_at: now
            }, { transaction });
        }
        if (guardian) await guardian.update({ user_id: user.id, updated_at: now }, { transaction });

        await transaction.commit();
        return res.status(201).json({
            success: true,
            message: "User account created successfully.",
            user: { id: user.id, full_name: user.full_name, email: user.email, role, school_id: user.school_id },
            ...(driver ? { driver_profile: { id: driver.id, licence_number: driver.licence_number, licence_expiry: driver.licence_expiry, verification_status: driver.verification_status } } : {}),
            ...(guardian ? { guardian_id: guardian.id } : {})
        });
    } catch (error) {
        if (transaction && !transaction.finished) await transaction.rollback();
        if (error.name === "SequelizeUniqueConstraintError") {
            return res.status(409).json({ success: false, message: "The email or guardian account is already linked." });
        }
        console.error("User provisioning failed:", error.message);
        return res.status(500).json({ success: false, message: "The user account could not be created." });
    }
});

router.get("/pending-users", authenticateToken, authorizeRoles(SYSTEM_ADMIN), enforceSchoolScope, async (req, res) => {
    try {
        const users = await req.models.User.findAll({
            where: { school_id: req.auth.school_id, status: "pending" },
            attributes: ["id", "full_name", "email", "school_id", "created_at"],
            include: [{ model: req.models.Role, as: "role", attributes: ["name"] }],
            order: [["created_at", "ASC"]]
        });
        return res.json({ success: true, users: users.map(user => ({
            id: user.id, full_name: user.full_name, email: user.email,
            school_id: user.school_id, created_at: user.created_at, role: user.role?.name || "Unknown"
        })) });
    } catch (error) {
        console.error("Pending account lookup failed:", error.message);
        return res.status(500).json({ success: false, message: "Unable to load pending account registrations." });
    }
});

router.patch("/users/:id/approve", authenticateToken, authorizeRoles(SYSTEM_ADMIN), enforceSchoolScope, async (req, res) => {
    try {
        const userId = Number(req.params.id);
        if (!Number.isInteger(userId) || userId < 1) return res.status(400).json({ success: false, message: "Invalid account ID." });
        const user = await req.models.User.findByPk(userId, {
            include: [{ model: req.models.Role, as: "role", attributes: ["name"] }]
        });
        if (!user || String(user.school_id) !== String(req.auth.school_id)) {
            return res.status(404).json({ success: false, message: "The account was not found in your school." });
        }
        if (user.status !== "pending" || !user.role ||
            !["Transport Administrator", "Driver", "Parent/Guardian"].includes(user.role.name)) {
            return res.status(409).json({ success: false, message: "This account is not awaiting approval." });
        }
        await user.update({ status: "active", updated_at: new Date() });
        return res.json({
            success: true,
            message: `${user.full_name}'s ${user.role.name} account has been approved.`,
            user: { id: user.id, full_name: user.full_name, email: user.email, role: user.role.name }
        });
    } catch (error) {
        console.error("Account approval failed:", error.message);
        return res.status(500).json({ success: false, message: "The account could not be approved." });
    }
});

export default function createSetupRouter(models) {
    const setupRouter = express.Router();
    setupRouter.use((req, res, next) => {
        req.models = models;
        next();
    });
    setupRouter.use(router);
    return setupRouter;
}
