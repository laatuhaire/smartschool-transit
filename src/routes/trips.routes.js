import express from "express";
import authenticateToken from "../middleware/authenticateToken.js";

const router = express.Router();

const MANAGER_ROLES = ["Transport Administrator", "System Administrator"];
const DRIVER_ROLE = "Driver";

const asyncHandler = (handler) => (req, res, next) =>
    Promise.resolve(handler(req, res, next)).catch(next);

function isManager(req) {
    return MANAGER_ROLES.includes(req.auth.role);
}

function requireManager(req, res) {
    if (!isManager(req)) {
        res.status(403).json({ message: "You are not permitted to manage trips." });
        return false;
    }

    return true;
}

async function getDriverProfile(models, req) {
    return models.Driver.findOne({
        where: { user_id: req.auth.id }
    });
}

async function getTripContext(models, tripId) {
    const trip = await models.Trip.findByPk(tripId);

    if (!trip) {
        return null;
    }

    const route = await models.Route.findByPk(trip.route_id);

    if (!route) {
        return null;
    }

    const plan = await models.Plan.findByPk(route.plan_id);

    if (!plan) {
        return null;
    }

    return { trip, route, plan };
}

async function canAccessTrip(models, req, context) {
    if (req.auth.role === "System Administrator") {
        return true;
    }

    if (req.auth.role === DRIVER_ROLE) {
        const driver = await getDriverProfile(models, req);
        return Boolean(driver && Number(driver.id) === Number(context.trip.driver_id));
    }

    return isManager(req) &&
        Number(context.plan.school_id) === Number(req.auth.school_id);
}

function validDate(value) {
    return typeof value === "string" &&
        /^\d{4}-\d{2}-\d{2}$/.test(value) &&
        !Number.isNaN(Date.parse(`${value}T00:00:00Z`));
}

async function writeAudit(req, action, entity, entityId) {
    const auditModel = req.auditEntryModel;

    if (!auditModel || typeof auditModel.create !== "function") {
        return;
    }

    try {
        await auditModel.create({
            actor_id: Number(req.auth.id),
            action,
            entity,
            entity_id: Number(entityId),
            time: new Date()
        });
    } catch {
        // Audit storage must not reverse a successful operational action.
    }
}

router.use(authenticateToken);

/*
 * GET /trips
 * Managers see trips belonging to their school.
 * Drivers see only trips assigned to their driver profile.
 */
router.get("/trips", asyncHandler(async (req, res) => {
    let trips;

    if (req.auth.role === DRIVER_ROLE) {
        const driver = await getDriverProfile(req.models, req);

        if (!driver) {
            return res.status(403).json({ message: "No driver profile is linked to this account." });
        }

        trips = await req.models.Trip.findAll({
            where: { driver_id: driver.id }
        });
    } else if (isManager(req)) {
        trips = await req.models.Trip.findAll();
        const scopedTrips = [];

        for (const trip of trips) {
            const context = await getTripContext(req.models, trip.id);

            if (context && (
                req.auth.role === "System Administrator" ||
                Number(context.plan.school_id) === Number(req.auth.school_id)
            )) {
                scopedTrips.push(trip);
            }
        }

        trips = scopedTrips;
    } else {
        return res.status(403).json({ message: "You are not permitted to view trips." });
    }

    return res.status(200).json({ trips });
}));

/*
 * POST /trips
 * Create a trip from a route belonging to an approved, valid plan.
 */
router.post("/trips", asyncHandler(async (req, res) => {
    if (!requireManager(req, res)) return;

    const { route_id, driver_id, vehicle_id, trip_date } = req.body;

    if (!route_id || !driver_id || !vehicle_id || !validDate(trip_date)) {
        return res.status(400).json({
            message: "route_id, driver_id, vehicle_id and a valid trip_date are required."
        });
    }

    const models = req.models;

    const route = await models.Route.findByPk(route_id);

    if (!route) {
        return res.status(404).json({ message: "Route not found." });
    }

    const plan = await models.Plan.findByPk(route.plan_id);

    if (!plan) {
        return res.status(404).json({ message: "The route's plan was not found." });
    }

    if (
        req.auth.role !== "System Administrator" &&
        Number(plan.school_id) !== Number(req.auth.school_id)
    ) {
        return res.status(403).json({ message: "This route belongs to another school." });
    }

    if (plan.status !== "approved" || plan.is_valid !== true) {
        return res.status(400).json({
            message: "Trips can only be created from approved and valid plans."
        });
    }

    if (
        trip_date < plan.effective_from ||
        (plan.effective_until && trip_date > plan.effective_until)
    ) {
        return res.status(400).json({
            message: "The trip date must fall within the plan's effective dates."
        });
    }

    if (Number(route.vehicle_id) !== Number(vehicle_id)) {
        return res.status(400).json({
            message: "The selected vehicle does not match the vehicle assigned to this route."
        });
    }

    const existingTrip = await models.Trip.findOne({
        where: {
            route_id: route.id,
            trip_date
        }
    });

    if (existingTrip) {
        return res.status(409).json({
            message: "A trip already exists for this route and date.",
            existing_trip_id: existingTrip.id
        });
    }

    const driver = await models.Driver.findByPk(driver_id);

    if (!driver) {
        return res.status(404).json({ message: "Driver profile not found." });
    }

    const driverUser = await models.User.findByPk(driver.user_id);

    if (
        !driverUser ||
        typeof driverUser.status !== "string" ||
        driverUser.status.toLowerCase() !== "active"
    ) {
        return res.status(400).json({
            message: "The driver's user account is missing or inactive."
        });
    }

    if (
        req.auth.role !== "System Administrator" &&
        Number(driverUser.school_id) !== Number(req.auth.school_id)
    ) {
        return res.status(403).json({
            message: "The driver does not belong to your school."
        });
    }

    const vehicle = await models.Vehicle.findByPk(vehicle_id);

    if (!vehicle) {
        return res.status(404).json({ message: "Vehicle not found." });
    }

    if (
        req.auth.role !== "System Administrator" &&
        Number(vehicle.school_id) !== Number(req.auth.school_id)
    ) {
        return res.status(403).json({
            message: "The vehicle does not belong to your school."
        });
    }

    if (vehicle.status !== "active") {
        return res.status(400).json({
            message: "The selected vehicle is not active."
        });
    }

    const trip = await models.Trip.create({
        route_id: route.id,
        driver_id: driver.id,
        vehicle_id: vehicle.id,
        trip_date,
        state: "scheduled",
        started_at: null,
        completed_at: null,
        completion_reason: null
    });

    await writeAudit(req, "trip.created", "Trip", trip.id);

    return res.status(201).json({
        message: "Trip created successfully.",
        trip
    });
}));

/*
 * GET /trips/:tripId
 * A driver can only view their own assigned trip.
 */
router.get("/trips/:tripId", asyncHandler(async (req, res) => {
    const models = req.models;
    const context = await getTripContext(models, req.params.tripId);

    if (!context) {
        return res.status(404).json({ message: "Trip not found." });
    }

    if (!(await canAccessTrip(models, req, context))) {
        return res.status(403).json({ message: "You cannot access this trip." });
    }

    const safetyCheck = await models.SafetyCheck.findOne({
        where: { trip_id: context.trip.id }
    });

    const stopEvents = await models.StopEvent.findAll({
        where: { trip_id: context.trip.id }
    });

    return res.status(200).json({
        trip: context.trip,
        route: context.route,
        safetyCheck,
        stopEvents
    });
}));

/*
 * POST /trips/:tripId/safety-check
 * The assigned driver records the pre-trip declaration.
 */
router.post("/trips/:tripId/safety-check", asyncHandler(async (req, res) => {
    const models = req.models;
    const context = await getTripContext(models, req.params.tripId);

    if (!context) {
        return res.status(404).json({ message: "Trip not found." });
    }

    if (req.auth.role !== DRIVER_ROLE) {
        return res.status(403).json({
            message: "Only the assigned driver can submit the safety declaration."
        });
    }

    if (!(await canAccessTrip(models, req, context))) {
        return res.status(403).json({ message: "This trip is not assigned to you." });
    }

    if (context.trip.state !== "scheduled") {
        return res.status(400).json({
            message: "A safety declaration can only be submitted for a scheduled trip."
        });
    }

    if (typeof req.body.inspection_recorded !== "boolean") {
        return res.status(400).json({
            message: "inspection_recorded must be true or false."
        });
    }

    const existing = await models.SafetyCheck.findOne({
        where: { trip_id: context.trip.id }
    });

    if (existing) {
        return res.status(409).json({
            message: "A safety declaration has already been submitted for this trip."
        });
    }

    const driver = await getDriverProfile(models, req);
    const driverUser = driver
        ? await models.User.findByPk(driver.user_id)
        : null;
    const licenceValid = Boolean(
        driver &&
        driver.verification_status === "verified" &&
        driver.licence_expiry &&
        driver.licence_expiry >= context.trip.trip_date &&
        driverUser &&
        typeof driverUser.status === "string" &&
        driverUser.status.toLowerCase() === "active"
    );

    const now = new Date();

    const safetyCheck = await models.SafetyCheck.create({
        trip_id: context.trip.id,
        driver_declared_at: now,
        confirmed_by: req.auth.id,
        confirmed_at: now,
        licence_valid: licenceValid,
        inspection_recorded: req.body.inspection_recorded
    });

    return res.status(201).json({
        message: "Safety declaration recorded.",
        safetyCheck,
        canStartTrip: licenceValid && req.body.inspection_recorded
    });
}));

/*
 * PATCH /trips/:tripId/start
 * A trip cannot start without a valid licence and recorded inspection.
 */
router.patch("/trips/:tripId/start", asyncHandler(async (req, res) => {
    const models = req.models;
    const context = await getTripContext(models, req.params.tripId);

    if (!context) {
        return res.status(404).json({ message: "Trip not found." });
    }

    if (req.auth.role !== DRIVER_ROLE) {
        return res.status(403).json({
            message: "Only the assigned driver can start this trip."
        });
    }

    if (!(await canAccessTrip(models, req, context))) {
        return res.status(403).json({ message: "This trip is not assigned to you." });
    }

    if (context.trip.state !== "scheduled") {
        return res.status(400).json({
            message: "Only scheduled trips can be started."
        });
    }

    const safetyCheck = await models.SafetyCheck.findOne({
        where: { trip_id: context.trip.id }
    });

    if (
        !safetyCheck ||
        safetyCheck.licence_valid !== true ||
        safetyCheck.inspection_recorded !== true ||
        !safetyCheck.confirmed_at
    ) {
        return res.status(400).json({
            message: "A valid licence and completed vehicle inspection are required before starting the trip."
        });
    }

    await context.trip.update({
        state: "in_progress",
        started_at: new Date()
    });

    await writeAudit(req, "trip.started", "Trip", context.trip.id);

    return res.status(200).json({
        message: "Trip started successfully.",
        trip: context.trip
    });
}));

/*
 * POST /trips/:tripId/stops
 * Record pickup, drop-off or absence for a student assigned to the route.
 */
router.post("/trips/:tripId/stops", asyncHandler(async (req, res) => {
    const models = req.models;
    const context = await getTripContext(models, req.params.tripId);

    if (!context) {
        return res.status(404).json({ message: "Trip not found." });
    }

    if (req.auth.role !== DRIVER_ROLE) {
        return res.status(403).json({
            message: "Only the assigned driver can record stop events."
        });
    }

    if (!(await canAccessTrip(models, req, context))) {
        return res.status(403).json({ message: "This trip is not assigned to you." });
    }

    if (context.trip.state !== "in_progress") {
        return res.status(400).json({
            message: "Stop events can only be recorded while a trip is in progress."
        });
    }

    const { student_id, status, reason, device_time } = req.body;
    const allowedStatuses = ["picked_up", "dropped_off", "absent"];

    if (!student_id || !allowedStatuses.includes(status)) {
        return res.status(400).json({
            message: "student_id and a valid status (picked_up, dropped_off or absent) are required."
        });
    }

    const routeStop = await models.RouteStop.findOne({
        where: {
            route_id: context.route.id,
            student_id
        }
    });

    if (!routeStop) {
        return res.status(400).json({
            message: "The student is not assigned to this trip's route."
        });
    }

    const studentEvents = await models.StopEvent.findAll({
        where: {
            trip_id: context.trip.id,
            student_id: Number(student_id)
        }
    });

    const previousStatuses = studentEvents.map(event => event.status);
    const terminalStatuses = ["dropped_off", "absent"];

    if (previousStatuses.some(eventStatus => terminalStatuses.includes(eventStatus))) {
        return res.status(409).json({
            message: "This student's stop record is already complete for the trip."
        });
    }

    const direction = context.plan.direction;

    if (direction === "AM") {
        const validMorningTransition =
            (status === "picked_up" && previousStatuses.length === 0) ||
            (status === "absent" && previousStatuses.length === 0) ||
            (status === "dropped_off" && previousStatuses.length === 1 &&
                previousStatuses[0] === "picked_up");

        if (!validMorningTransition) {
            return res.status(409).json({
                message: "Morning stop events must be recorded as picked_up then dropped_off, or absent."
            });
        }
    } else if (direction === "PM") {
        const validAfternoonTransition =
            (status === "dropped_off" && previousStatuses.length === 0) ||
            (status === "absent" && previousStatuses.length === 0);

        if (!validAfternoonTransition) {
            return res.status(409).json({
                message: "Afternoon stop events must be recorded once as dropped_off or absent."
            });
        }
    } else {
        return res.status(400).json({
            message: "The trip plan has an unsupported direction."
        });
    }

    const eventDeviceTime = device_time ? new Date(device_time) : new Date();

    if (Number.isNaN(eventDeviceTime.getTime())) {
        return res.status(400).json({ message: "device_time is invalid." });
    }

    const stopEvent = await models.StopEvent.create({
        trip_id: context.trip.id,
        student_id,
        status,
        reason: reason || null,
        device_time: eventDeviceTime,
        server_time: new Date()
    });

    return res.status(201).json({
        message: "Stop event recorded successfully.",
        stopEvent
    });
}));

/*
 * PATCH /trips/:tripId/complete
 * Only the assigned driver can complete an in-progress trip.
 */
router.patch("/trips/:tripId/complete", asyncHandler(async (req, res) => {
    const models = req.models;
    const context = await getTripContext(models, req.params.tripId);

    if (!context) {
        return res.status(404).json({ message: "Trip not found." });
    }

    if (req.auth.role !== DRIVER_ROLE) {
        return res.status(403).json({
            message: "Only the assigned driver can complete this trip."
        });
    }

    if (!(await canAccessTrip(models, req, context))) {
        return res.status(403).json({ message: "This trip is not assigned to you." });
    }

    if (context.trip.state !== "in_progress") {
        return res.status(400).json({
            message: "Only trips in progress can be completed."
        });
    }

    const routeStops = await models.RouteStop.findAll({
        where: { route_id: context.route.id }
    });
    const stopEvents = await models.StopEvent.findAll({
        where: { trip_id: context.trip.id }
    });

    const completedStudentIds = new Set(
        stopEvents
            .filter(event => event.status === "dropped_off" || event.status === "absent")
            .map(event => Number(event.student_id))
    );
    const outstandingStudentIds = routeStops
        .map(stop => Number(stop.student_id))
        .filter(studentId => !completedStudentIds.has(studentId));

    if (outstandingStudentIds.length) {
        return res.status(409).json({
            message: "The trip cannot be completed until every assigned student is recorded as dropped_off or absent.",
            outstanding_student_ids: outstandingStudentIds
        });
    }

    await context.trip.update({
        state: "completed",
        completed_at: new Date(),
        completion_reason: req.body.completion_reason || null
    });

    await writeAudit(req, "trip.completed", "Trip", context.trip.id);

    return res.status(200).json({
        message: "Trip completed successfully.",
        trip: context.trip
    });
}));

/*
 * PATCH /trips/:tripId/cancel
 * Managers may cancel trips that have not started.
 */
router.patch("/trips/:tripId/cancel", asyncHandler(async (req, res) => {
    if (!requireManager(req, res)) return;

    const models = req.models;
    const context = await getTripContext(models, req.params.tripId);

    if (!context) {
        return res.status(404).json({ message: "Trip not found." });
    }

    if (
        req.auth.role !== "System Administrator" &&
        Number(context.plan.school_id) !== Number(req.auth.school_id)
    ) {
        return res.status(403).json({ message: "This trip belongs to another school." });
    }

    if (context.trip.state !== "scheduled") {
        return res.status(400).json({
            message: "Only scheduled trips can be cancelled."
        });
    }

    await context.trip.update({
        state: "cancelled",
        completion_reason: req.body.reason || "Cancelled by transport management."
    });

    await writeAudit(req, "trip.cancelled", "Trip", context.trip.id);

    return res.status(200).json({
        message: "Trip cancelled successfully.",
        trip: context.trip
    });
}));


/*
 * POST /trips/:tripId/incidents
 * The assigned driver reports an incident during an active trip.
 */
router.post("/trips/:tripId/incidents", asyncHandler(async (req, res) => {
    const models = req.models;
    const context = await getTripContext(models, req.params.tripId);

    if (!context) {
        return res.status(404).json({ message: "Trip not found." });
    }

    if (req.auth.role !== DRIVER_ROLE) {
        return res.status(403).json({
            message: "Only the assigned driver can report a trip incident."
        });
    }

    if (!(await canAccessTrip(models, req, context))) {
        return res.status(403).json({
            message: "This trip is not assigned to you."
        });
    }

    if (context.trip.state !== "in_progress") {
        return res.status(400).json({
            message: "Incidents can only be reported during an active trip."
        });
    }

    const incidentType = req.body.incident_type;

    if (
        typeof incidentType !== "string" ||
        !incidentType.trim() ||
        incidentType.trim().length > 20
    ) {
        return res.status(400).json({
            message: "incident_type is required and must not exceed 20 characters."
        });
    }

    const incident = await models.Incident.create({
        trip_id: context.trip.id,
        incident_type: incidentType.trim(),
        reported_at: new Date(),
        state: "open",
        outcome: null
    });

    await writeAudit(req, "incident.reported", "Incident", incident.id);

    return res.status(201).json({
        message: "Trip incident reported successfully.",
        incident
    });
}));

/*
 * GET /trips/:tripId/incidents
 * Only users authorised to access the trip can view its incidents.
 */
router.get("/trips/:tripId/incidents", asyncHandler(async (req, res) => {
    const models = req.models;
    const context = await getTripContext(models, req.params.tripId);

    if (!context) {
        return res.status(404).json({ message: "Trip not found." });
    }

    if (!(await canAccessTrip(models, req, context))) {
        return res.status(403).json({
            message: "You cannot access incidents for this trip."
        });
    }

    const incidents = await models.Incident.findAll({
        where: { trip_id: context.trip.id }
    });

    return res.status(200).json({ incidents });
}));

/*
 * PATCH /trips/:tripId/incidents/:incidentId
 * Managers update an incident's state and record its outcome.
 */
router.patch("/trips/:tripId/incidents/:incidentId", asyncHandler(async (req, res) => {
    if (!requireManager(req, res)) return;

    const models = req.models;
    const context = await getTripContext(models, req.params.tripId);

    if (!context) {
        return res.status(404).json({ message: "Trip not found." });
    }

    if (
        req.auth.role !== "System Administrator" &&
        Number(context.plan.school_id) !== Number(req.auth.school_id)
    ) {
        return res.status(403).json({
            message: "This trip belongs to another school."
        });
    }

    const incident = await models.Incident.findByPk(req.params.incidentId);

    if (!incident || Number(incident.trip_id) !== Number(context.trip.id)) {
        return res.status(404).json({ message: "Incident not found for this trip." });
    }

    const { state, outcome } = req.body;

    if (!["open", "resolved"].includes(state)) {
        return res.status(400).json({
            message: "state must be either open or resolved."
        });
    }

    if (outcome !== undefined && typeof outcome !== "string") {
        return res.status(400).json({
            message: "outcome must be a string."
        });
    }

    if (state === "resolved" && (!outcome || !outcome.trim())) {
        return res.status(400).json({
            message: "An outcome is required when resolving an incident."
        });
    }

    await incident.update({
        state,
        outcome: outcome === undefined ? incident.outcome : outcome.trim() || null
    });

    await writeAudit(req, "incident.updated", "Incident", incident.id);

    return res.status(200).json({
        message: "Incident updated successfully.",
        incident
    });
}));
export default (models, auditEntryModel = null) => {
    const tripRouter = express.Router();
    tripRouter.use((req, res, next) => {
        req.models = models;
        req.auditEntryModel = auditEntryModel;
        next();
    });
    tripRouter.use(router);
    return tripRouter;
};
