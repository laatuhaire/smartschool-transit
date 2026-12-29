import express from "express";
import authenticateToken from "../middleware/authenticateToken.js";
import { authorizeRoles } from "../middleware/authorizeRoles.js";
import enforceSchoolScope from "../middleware/enforceSchoolScope.js";
import {
    positiveInteger,
    validateDriver,
    validateSchoolSettings,
    validateVehicle,
} from "../validators/management.validators.js";

const MANAGERS = ["System Administrator", "Transport Administrator"];

function createManagementRouter(models) {
    const router = express.Router();

    router.use((req, res, next) => {
        req.models = models;
        next();
    });

    router.use("/vehicles", authenticateToken, authorizeRoles(...MANAGERS), enforceSchoolScope);
    router.use("/drivers", authenticateToken, authorizeRoles(...MANAGERS), enforceSchoolScope);

    function schoolAllowed(req, schoolId) {
        if (!positiveInteger(schoolId)) {
            return false;
        }

        return req.isGlobalAdmin === true ||
            String(req.schoolId) === String(schoolId);
    }

    function getSchoolId(req, suppliedId) {
        if (req.isGlobalAdmin) {
            return suppliedId;
        }

        return req.schoolId;
    }

    function sendError(res, error) {
        if (error.name === "SequelizeUniqueConstraintError") {
            return res.status(409).json({ message: "A record with that unique value already exists." });
        }

        if (error.name === "SequelizeForeignKeyConstraintError") {
            return res.status(400).json({ message: "The supplied related record does not exist." });
        }

        return res.status(500).json({ message: "An unexpected server error occurred." });
    }

    async function findVehicle(req, res) {
        if (!positiveInteger(req.params.id)) {
            res.status(400).json({ message: "Invalid vehicle ID." });
            return null;
        }

        const vehicle = await models.Vehicle.findByPk(req.params.id);

        if (!vehicle) {
            res.status(404).json({ message: "Vehicle not found." });
            return null;
        }

        if (!schoolAllowed(req, vehicle.school_id)) {
            res.status(403).json({ message: "You cannot access this school's vehicle." });
            return null;
        }

        return vehicle;
    }

    async function findDriver(req, res) {
        if (!positiveInteger(req.params.id)) {
            res.status(400).json({ message: "Invalid driver ID." });
            return null;
        }

        const driver = await models.Driver.findByPk(req.params.id);

        if (!driver) {
            res.status(404).json({ message: "Driver not found." });
            return null;
        }

        const user = await models.User.findByPk(driver.user_id);

        if (!user || !schoolAllowed(req, user.school_id)) {
            res.status(403).json({ message: "You cannot access this school's driver." });
            return null;
        }

        return driver;
    }

    // VEHICLES

    router.get("/vehicles", async (req, res) => {
        try {
            const where = {};

            if (req.isGlobalAdmin) {
                if (req.query.school_id) {
                    if (!positiveInteger(req.query.school_id)) {
                        return res.status(400).json({ message: "Invalid school_id." });
                    }
                    where.school_id = Number(req.query.school_id);
                }
            } else {
                where.school_id = req.schoolId;
            }

            const vehicles = await models.Vehicle.findAll({ where, order: [["id", "ASC"]] });
            return res.json({ data: vehicles });
        } catch (error) {
            return sendError(res, error);
        }
    });

    router.post("/vehicles", async (req, res) => {
        try {
            const errors = validateVehicle(req.body);
            if (errors.length) {
                return res.status(400).json({ message: "Validation failed.", errors });
            }

            const schoolId = getSchoolId(req, req.body.school_id);

            if (!schoolAllowed(req, schoolId)) {
                return res.status(403).json({ message: "A valid school_id is required for this operation." });
            }

            const vehicle = await models.Vehicle.create({
                school_id: Number(schoolId),
                plate_number: req.body.plate_number.trim(),
                name: req.body.name?.trim() || null,
                passenger_seats: Number(req.body.passenger_seats),
                km_per_litre: Number(req.body.km_per_litre),
                status: req.body.status.trim().toLowerCase(),
                created_at: new Date(),
                updated_at: new Date()
            });

            return res.status(201).json({ message: "Vehicle created successfully.", data: vehicle });
        } catch (error) {
            return sendError(res, error);
        }
    });

    router.get("/vehicles/:id", async (req, res) => {
        try {
            const vehicle = await findVehicle(req, res);
            if (!vehicle) return;
            return res.json({ data: vehicle });
        } catch (error) {
            return sendError(res, error);
        }
    });

    router.patch("/vehicles/:id", async (req, res) => {
        try {
            const vehicle = await findVehicle(req, res);
            if (!vehicle) return;

            const errors = validateVehicle(req.body, true);
            if (errors.length) {
                return res.status(400).json({ message: "Validation failed.", errors });
            }

            const allowed = ["plate_number", "name", "passenger_seats", "km_per_litre", "status"];
            const updates = {};

            for (const field of allowed) {
                if (req.body[field] !== undefined) {
                    updates[field] = req.body[field];
                }
            }

            if (updates.plate_number !== undefined) updates.plate_number = updates.plate_number.trim();
            if (updates.name !== undefined && updates.name !== null) updates.name = updates.name.trim();
            if (updates.status !== undefined) updates.status = updates.status.trim().toLowerCase();
            if (updates.passenger_seats !== undefined) updates.passenger_seats = Number(updates.passenger_seats);
            if (updates.km_per_litre !== undefined) updates.km_per_litre = Number(updates.km_per_litre);

            if (Object.keys(updates).length === 0) {
                return res.status(400).json({ message: "No editable vehicle fields were supplied." });
            }

            updates.updated_at = new Date();
            await vehicle.update(updates);

            return res.json({ message: "Vehicle updated successfully.", data: vehicle });
        } catch (error) {
            return sendError(res, error);
        }
    });

    // DRIVERS

    router.get("/drivers", async (req, res) => {
        try {
            const users = await models.User.findAll({
                where: req.isGlobalAdmin ? {} : { school_id: req.schoolId },
                attributes: ["id", "school_id"]
            });

            const userIds = users.map(user => user.id);
            const drivers = await models.Driver.findAll({
                where: { user_id: userIds },
                order: [["id", "ASC"]]
            });

            return res.json({ data: drivers });
        } catch (error) {
            return sendError(res, error);
        }
    });

    router.post("/drivers", async (req, res) => {
        try {
            const errors = validateDriver(req.body);
            if (errors.length) {
                return res.status(400).json({ message: "Validation failed.", errors });
            }

            const user = await models.User.findByPk(req.body.user_id, {
                include: [{ model: models.Role, as: "role", attributes: ["id", "name"] }]
            });

            if (!user) {
                return res.status(404).json({ message: "User account not found." });
            }

            if (!schoolAllowed(req, user.school_id)) {
                return res.status(403).json({ message: "You cannot assign a driver from another school." });
            }

            if (!user.role || user.role.name !== "Driver") {
                return res.status(400).json({ message: "The selected user must have the Driver role." });
            }

            if (user.status !== "active") {
                return res.status(400).json({ message: "The selected driver account must be active." });
            }

            const existing = await models.Driver.findOne({ where: { user_id: user.id } });
            if (existing) {
                return res.status(409).json({ message: "This user already has a driver profile." });
            }

            const driver = await models.Driver.create({
                user_id: user.id,
                licence_number: req.body.licence_number.trim(),
                licence_expiry: req.body.licence_expiry,
                verification_status: req.body.verification_status.trim(),
                created_at: new Date(),
                updated_at: new Date()
            });

            return res.status(201).json({ message: "Driver profile created successfully.", data: driver });
        } catch (error) {
            return sendError(res, error);
        }
    });

    router.get("/drivers/:id", async (req, res) => {
        try {
            const driver = await findDriver(req, res);
            if (!driver) return;
            return res.json({ data: driver });
        } catch (error) {
            return sendError(res, error);
        }
    });

    router.patch("/drivers/:id", async (req, res) => {
        try {
            const driver = await findDriver(req, res);
            if (!driver) return;

            const errors = validateDriver(req.body, true);
            if (errors.length) {
                return res.status(400).json({ message: "Validation failed.", errors });
            }

            const updates = {};
            for (const field of ["licence_number", "licence_expiry", "verification_status"]) {
                if (req.body[field] !== undefined) {
                    updates[field] = req.body[field];
                }
            }

            if (Object.keys(updates).length === 0) {
                return res.status(400).json({ message: "No editable driver fields were supplied." });
            }

            if (updates.licence_number !== undefined) updates.licence_number = updates.licence_number.trim();
            if (updates.verification_status !== undefined) {
                updates.verification_status = updates.verification_status.trim();
            }

            updates.updated_at = new Date();
            await driver.update(updates);

            return res.json({ message: "Driver profile updated successfully.", data: driver });
        } catch (error) {
            return sendError(res, error);
        }
    });

    // SCHOOL DETAILS
    // Return the registered school location so maps work for schools anywhere in Uganda.
    router.get("/schools/:schoolId", authenticateToken, authorizeRoles(...MANAGERS, "Driver", "Parent/Guardian"), enforceSchoolScope, async (req, res) => {
        try {
            const schoolId = Number(req.params.schoolId);

            if (!schoolAllowed(req, schoolId)) {
                return res.status(403).json({ message: "You cannot access this school's details." });
            }

            const school = await models.School.findByPk(schoolId);
            if (!school) {
                return res.status(404).json({ message: "School not found." });
            }

            return res.json({
                data: {
                    id: school.id,
                    name: school.name,
                    latitude: school.latitude,
                    longitude: school.longitude,
                    operating_radius_km: school.operating_radius_km
                }
            });
        } catch (error) {
            return sendError(res, error);
        }
    });

    // SCHOOL SETTINGS

    router.get("/schools/:schoolId/settings", authenticateToken, authorizeRoles(...MANAGERS), enforceSchoolScope, async (req, res) => {
        try {
            const schoolId = Number(req.params.schoolId);

            if (!schoolAllowed(req, schoolId)) {
                return res.status(403).json({ message: "You cannot access these school settings." });
            }

            const settings = await models.SchoolSetting.findOne({
                where: { school_id: schoolId }
            });

            if (!settings) {
                return res.status(404).json({ message: "School settings not found." });
            }

            return res.json({ data: settings });
        } catch (error) {
            return sendError(res, error);
        }
    });

    router.put("/schools/:schoolId/settings", authenticateToken, authorizeRoles(...MANAGERS), enforceSchoolScope, async (req, res) => {
        try {
            const schoolId = Number(req.params.schoolId);

            if (!schoolAllowed(req, schoolId)) {
                return res.status(403).json({ message: "You cannot update these school settings." });
            }

            const errors = validateSchoolSettings(req.body);
            if (errors.length) {
                return res.status(400).json({ message: "Validation failed.", errors });
            }

            const values = {
                ride_limit_minutes: Number(req.body.ride_limit_minutes),
                planning_buffer_percent: Number(req.body.planning_buffer_percent),
                dwell_seconds: Number(req.body.dwell_seconds),
                earliest_pickup_time: req.body.earliest_pickup_time,
                arrival_window_start: req.body.arrival_window_start,
                arrival_window_end: req.body.arrival_window_end,
                dismissal_time: req.body.dismissal_time,
                max_wait_stop_minutes: Number(req.body.max_wait_stop_minutes),
                handover_age_limit: Number(req.body.handover_age_limit),
                absence_cutoff_time: req.body.absence_cutoff_time,
                updated_at: new Date()
            };

            let settings = await models.SchoolSetting.findOne({
                where: { school_id: schoolId }
            });

            if (settings) {
                await settings.update(values);
            } else {
                settings = await models.SchoolSetting.create({
                    school_id: schoolId,
                    ...values
                });
            }

            return res.json({ message: "School settings saved successfully.", data: settings });
        } catch (error) {
            return sendError(res, error);
        }
    });

    router.patch("/schools/:schoolId/settings", authenticateToken, authorizeRoles(...MANAGERS), enforceSchoolScope, async (req, res) => {
        try {
            const schoolId = Number(req.params.schoolId);

            if (!schoolAllowed(req, schoolId)) {
                return res.status(403).json({ message: "You cannot update these school settings." });
            }

            const errors = validateSchoolSettings(req.body, true);
            if (errors.length) {
                return res.status(400).json({ message: "Validation failed.", errors });
            }

            const allowed = [
                "ride_limit_minutes",
                "planning_buffer_percent",
                "dwell_seconds",
                "earliest_pickup_time",
                "arrival_window_start",
                "arrival_window_end",
                "dismissal_time",
                "max_wait_stop_minutes",
                "handover_age_limit",
                "absence_cutoff_time"
            ];

            const updates = {};
            for (const field of allowed) {
                if (req.body[field] !== undefined) {
                    updates[field] = req.body[field];
                }
            }

            if (Object.keys(updates).length === 0) {
                return res.status(400).json({ message: "No editable school settings were supplied." });
            }

            for (const field of [
                "ride_limit_minutes",
                "planning_buffer_percent",
                "dwell_seconds",
                "max_wait_stop_minutes",
                "handover_age_limit"
            ]) {
                if (updates[field] !== undefined) updates[field] = Number(updates[field]);
            }

            updates.updated_at = new Date();

            const settings = await models.SchoolSetting.findOne({
                where: { school_id: schoolId }
            });

            if (!settings) {
                return res.status(404).json({ message: "School settings not found. Use PUT to create them." });
            }

            await settings.update(updates);
            return res.json({ message: "School settings updated successfully.", data: settings });
        } catch (error) {
            return sendError(res, error);
        }
    });

    return router;
}

export default createManagementRouter;
export { positiveInteger, validateDriver, validateSchoolSettings, validateVehicle } from "../validators/management.validators.js";




