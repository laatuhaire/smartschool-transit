import {
    asyncHandler,
    requireManager,
    isManager,
    getDriverProfile,
    getTripContext,
    canAccessTrip,
    writeAudit,
    DRIVER_ROLE,
} from "../services/tripAccess.js";

export default function registerTripLifecycleRoutes(router) {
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
        const licenceValid = Boolean(
            driver &&
            String(driver.verification_status ?? "").trim().toLowerCase() === "verified" &&
            driver.licence_expiry &&
            driver.licence_expiry >= context.trip.trip_date
        );
    
        const now = new Date();
    
        const safetyCheck = await models.SafetyCheck.create({
            trip_id: context.trip.id,
            driver_declared_at: now,
            driver_declared_by: req.auth.id,
            confirmed_by: null,
            confirmed_at: null,
            licence_valid: licenceValid,
            inspection_recorded: req.body.inspection_recorded
        });
    
        return res.status(201).json({
            message: "Driver safety declaration recorded; administrator confirmation is still required.",
            safetyCheck,
            canStartTrip: false
        });
    }));
    
    /*
     * PATCH /trips/:tripId/safety-check/confirm
     * A school transport manager confirms the driver's declaration and inspection.
     */
    router.patch("/trips/:tripId/safety-check/confirm", asyncHandler(async (req, res) => {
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
            return res.status(409).json({
                message: "Safety confirmation is only available before the trip starts."
            });
        }
    
        const safetyCheck = await models.SafetyCheck.findOne({
            where: { trip_id: context.trip.id }
        });
    
        if (!safetyCheck) {
            return res.status(404).json({
                message: "The driver must submit a safety declaration before administrator confirmation."
            });
        }
    
        if (safetyCheck.confirmed_by || safetyCheck.confirmed_at) {
            return res.status(409).json({
                message: "The safety declaration has already been confirmed."
            });
        }
    
        if (safetyCheck.inspection_recorded !== true) {
            return res.status(409).json({
                message: "The vehicle inspection must be recorded as complete before confirmation."
            });
        }
    
        const driver = await models.Driver.findByPk(context.trip.driver_id);
        const driverUser = driver
            ? await models.User.findByPk(driver.user_id)
            : null;
        const vehicle = await models.Vehicle.findByPk(context.trip.vehicle_id);
    
        const driverReady = Boolean(
            driver &&
            String(driver.verification_status ?? "").trim().toLowerCase() === "verified" &&
            driver.licence_expiry &&
            driver.licence_expiry >= context.trip.trip_date &&
            driverUser &&
            typeof driverUser.status === "string" &&
            driverUser.status.toLowerCase() === "active"
        );
    
        if (!driverReady) {
            return res.status(409).json({
                message: "The assigned driver must have an active account, verified profile and valid licence."
            });
        }
    
        if (!vehicle || typeof vehicle.status !== "string" || vehicle.status.trim().toLowerCase() !== "active") {
            return res.status(409).json({
                message: "The assigned vehicle must be active before safety confirmation."
            });
        }
    
        await safetyCheck.update({
            licence_valid: true,
            confirmed_by: req.auth.id,
            confirmed_at: new Date()
        });
    
        await writeAudit(req, "trip.safety_confirmed", "Trip", context.trip.id);
    
        return res.status(200).json({
            message: "Driver safety declaration confirmed.",
            safetyCheck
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
        const driver = await models.Driver.findByPk(context.trip.driver_id);
        const driverUser = driver
            ? await models.User.findByPk(driver.user_id)
            : null;
        const vehicle = await models.Vehicle.findByPk(context.trip.vehicle_id);
    
        const driverReady = Boolean(
            driver &&
            String(driver.verification_status ?? "").trim().toLowerCase() === "verified" &&
            driver.licence_expiry &&
            driver.licence_expiry >= context.trip.trip_date &&
            driverUser &&
            typeof driverUser.status === "string" &&
            driverUser.status.toLowerCase() === "active"
        );
    
        if (
            !safetyCheck ||
            safetyCheck.licence_valid !== true ||
            safetyCheck.inspection_recorded !== true ||
            !safetyCheck.confirmed_by ||
            !safetyCheck.confirmed_at ||
            !driverReady ||
            !vehicle ||
            (typeof vehicle.status !== "string" || vehicle.status.trim().toLowerCase() !== "active")
        ) {
            return res.status(400).json({
                message: "A manager-confirmed safety declaration, verified driver with a valid licence and active vehicle are required before starting the trip."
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
    
        if (req.auth.role !== DRIVER_ROLE && !isManager(req)) {
            return res.status(403).json({
                message: "Only the assigned driver or an authorised transport administrator can record stop events."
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
        const allowedStatuses = context.plan.direction === "AM"
            ? ["picked_up", "absent"]
            : ["dropped_off", "absent"];
    
        if (!student_id || !allowedStatuses.includes(status)) {
            return res.status(400).json({
                message: context.plan.direction === "AM"
                    ? "student_id and a valid AM status (picked_up or absent) are required."
                    : "student_id and a valid PM status (dropped_off or absent) are required."
            });
        }
    
        if (status === "absent" && (!reason || !String(reason).trim())) {
            return res.status(400).json({
                message: "A reason is required when recording a student as absent."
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
    
        const existingStopEvent = await models.StopEvent.findOne({
            where: {
                trip_id: context.trip.id,
                student_id
            }
        });
    
        if (existingStopEvent) {
            return res.status(409).json({
                message: "A stop outcome has already been recorded for this student."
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
    
        const openIncidents = await models.Incident.findAll({
            where: { trip_id: context.trip.id, state: "open" }
        });
    
        if (openIncidents.length) {
            return res.status(409).json({
                message: "The trip cannot be completed until all reported incidents are resolved by transport management.",
                open_incident_ids: openIncidents.map(incident => Number(incident.id))
            });
        }
    
        const routeStops = await models.RouteStop.findAll({
            where: { route_id: context.route.id }
        });
        const stopEvents = await models.StopEvent.findAll({
            where: { trip_id: context.trip.id }
        });
        const expectedOutcome = context.plan.direction === "AM"
            ? "picked_up"
            : "dropped_off";
        const outcomesByStudent = new Map(
            stopEvents.map(event => [Number(event.student_id), event.status])
        );
        const unaccountedStudentIds = routeStops
            .filter(stop => !["absent", expectedOutcome].includes(
                outcomesByStudent.get(Number(stop.student_id))
            ))
            .map(stop => Number(stop.student_id));
    
        if (unaccountedStudentIds.length) {
            return res.status(409).json({
                message: "The trip cannot be completed until every assigned student is accounted for.",
                unaccounted_student_ids: unaccountedStudentIds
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
}
