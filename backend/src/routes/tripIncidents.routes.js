import {
    asyncHandler,
    requireManager,
    getTripContext,
    canAccessTrip,
    writeAudit,
    DRIVER_ROLE,
} from "../services/tripAccess.js";

const INCIDENT_TYPES = new Set([
    "traffic_delay",
    "vehicle_breakdown",
    "out_of_fuel",
    "driver_emergency",
    "other"
]);
const INTERRUPTING_TYPES = new Set(["vehicle_breakdown", "out_of_fuel", "driver_emergency"]);

export default function registerTripIncidentRoutes(router) {
    router.post("/trips/:tripId/incidents", asyncHandler(async (req, res) => {
        const models = req.models;
        const context = await getTripContext(models, req.params.tripId);

        if (!context) return res.status(404).json({ message: "Trip not found." });
        if (req.auth.role !== DRIVER_ROLE) {
            return res.status(403).json({ message: "Only the assigned driver can report a trip incident." });
        }
        if (!(await canAccessTrip(models, req, context))) {
            return res.status(403).json({ message: "This trip is not assigned to you." });
        }
        if (context.trip.state !== "in_progress") {
            return res.status(400).json({ message: "Incidents can only be reported during an active trip." });
        }

        const incidentType = String(req.body.incident_type || "").trim();
        const description = typeof req.body.description === "string" ? req.body.description.trim() : "";
        const delay = req.body.estimated_delay_minutes;

        if (!INCIDENT_TYPES.has(incidentType)) {
            return res.status(400).json({
                message: "Choose traffic_delay, vehicle_breakdown, out_of_fuel, driver_emergency or other."
            });
        }
        if (description.length > 1000) {
            return res.status(400).json({ message: "Incident description must not exceed 1000 characters." });
        }
        if (delay !== undefined && delay !== null &&
            (!Number.isInteger(Number(delay)) || Number(delay) < 0 || Number(delay) > 1440)) {
            return res.status(400).json({ message: "Estimated delay must be between 0 and 1440 minutes." });
        }

        const incident = await models.Incident.create({
            trip_id: context.trip.id,
            incident_type: incidentType,
            description: description || null,
            estimated_delay_minutes: delay === undefined || delay === null ? null : Number(delay),
            guardian_message: null,
            replacement_vehicle_id: null,
            replacement_driver_id: null,
            reported_by: req.auth.id,
            reported_at: new Date(),
            state: "open",
            outcome: null,
            resolved_by: null,
            resolved_at: null
        });

        if (INTERRUPTING_TYPES.has(incidentType)) {
            await context.trip.update({ state: "interrupted" });
        }

        await writeAudit(req, "incident.reported", "Incident", incident.id);
        return res.status(201).json({
            message: INTERRUPTING_TYPES.has(incidentType)
                ? "Incident reported. The trip is paused pending transport management action."
                : "Incident reported successfully.",
            incident,
            trip: context.trip
        });
    }));

    router.get("/trips/:tripId/incidents", asyncHandler(async (req, res) => {
        const context = await getTripContext(req.models, req.params.tripId);
        if (!context) return res.status(404).json({ message: "Trip not found." });
        if (!(await canAccessTrip(req.models, req, context))) {
            return res.status(403).json({ message: "You cannot access incidents for this trip." });
        }
        const incidents = await req.models.Incident.findAll({
            where: { trip_id: context.trip.id }
        });
        return res.status(200).json({ incidents });
    }));

    router.patch("/trips/:tripId/incidents/:incidentId", asyncHandler(async (req, res) => {
        if (!requireManager(req, res)) return;

        const models = req.models;
        const context = await getTripContext(models, req.params.tripId);
        if (!context) return res.status(404).json({ message: "Trip not found." });
        if (req.auth.role !== "System Administrator" &&
            Number(context.plan.school_id) !== Number(req.auth.school_id)) {
            return res.status(403).json({ message: "This trip belongs to another school." });
        }

        const incident = await models.Incident.findByPk(req.params.incidentId);
        if (!incident || Number(incident.trip_id) !== Number(context.trip.id)) {
            return res.status(404).json({ message: "Incident not found for this trip." });
        }

        const {
            state,
            outcome,
            guardian_message: guardianMessage,
            replacement_vehicle_id: replacementVehicleId,
            replacement_driver_id: replacementDriverId
        } = req.body;

        if (!["open", "resolved"].includes(state)) {
            return res.status(400).json({ message: "state must be either open or resolved." });
        }
        if (outcome !== undefined && typeof outcome !== "string") {
            return res.status(400).json({ message: "outcome must be a string." });
        }
        if (guardianMessage !== undefined &&
            (typeof guardianMessage !== "string" || guardianMessage.trim().length > 1000)) {
            return res.status(400).json({ message: "Guardian update must be text of at most 1000 characters." });
        }
        if (state === "resolved" && (!outcome || !outcome.trim())) {
            return res.status(400).json({ message: "An outcome is required when resolving an incident." });
        }
        if (state === "resolved" && incident.incident_type === "vehicle_breakdown" && !replacementVehicleId) {
            return res.status(400).json({ message: "Select an active replacement vehicle before resolving a breakdown." });
        }
        if (state === "resolved" && incident.incident_type === "driver_emergency" && !replacementDriverId) {
            return res.status(400).json({ message: "Select a verified replacement driver before resolving a driver emergency." });
        }

        const updates = {
            state,
            outcome: state === "resolved" ? outcome.trim() : null,
            resolved_by: state === "resolved" ? req.auth.id : null,
            resolved_at: state === "resolved" ? new Date() : null
        };
        if (guardianMessage !== undefined) updates.guardian_message = guardianMessage.trim() || null;

        if (replacementVehicleId) {
            const vehicle = await models.Vehicle.findByPk(replacementVehicleId);
            if (!vehicle || Number(vehicle.school_id) !== Number(context.plan.school_id) ||
                String(vehicle.status || "").toLowerCase() !== "active") {
                return res.status(400).json({ message: "Replacement vehicle must be active and belong to this school." });
            }
            if (Number(vehicle.passenger_seats) < Number(context.route.seats_used)) {
                return res.status(400).json({ message: "Replacement vehicle does not have enough seats for every assigned student." });
            }
            const vehicleTrips = await models.Trip.findAll({ where: { trip_date: context.trip.trip_date, vehicle_id: vehicle.id } });
            if (vehicleTrips.some(item => Number(item.id) !== Number(context.trip.id) && ["scheduled", "in_progress", "interrupted"].includes(item.state))) {
                return res.status(409).json({ message: "Replacement vehicle is already assigned to another trip on this date." });
            }
            if (state !== "resolved") {
                return res.status(400).json({ message: "A replacement vehicle can only be assigned while resolving the incident." });
            }
            const originalVehicle = await models.Vehicle.findByPk(context.trip.vehicle_id);
            if (originalVehicle && Number(originalVehicle.id) !== Number(vehicle.id)) {
                await originalVehicle.update({ status: "maintenance" });
            }
            await context.trip.update({ vehicle_id: vehicle.id });
            updates.replacement_vehicle_id = vehicle.id;
        }

        if (replacementDriverId) {
            const driver = await models.Driver.findByPk(replacementDriverId);
            const user = driver ? await models.User.findByPk(driver.user_id) : null;
            if (!driver || !user || Number(user.school_id) !== Number(context.plan.school_id) ||
                String(user.status || "").toLowerCase() !== "active" ||
                driver.verification_status !== "verified" ||
                !driver.licence_expiry || driver.licence_expiry < context.trip.trip_date) {
                return res.status(400).json({ message: "Replacement driver must be verified, active and hold a valid licence for the trip date." });
            }
            const driverTrips = await models.Trip.findAll({ where: { trip_date: context.trip.trip_date, driver_id: driver.id } });
            if (driverTrips.some(item => Number(item.id) !== Number(context.trip.id) && ["scheduled", "in_progress", "interrupted"].includes(item.state))) {
                return res.status(409).json({ message: "Replacement driver is already assigned to another trip on this date." });
            }
            if (state !== "resolved") {
                return res.status(400).json({ message: "A replacement driver can only be assigned while resolving the incident." });
            }
            await context.trip.update({ driver_id: driver.id });
            updates.replacement_driver_id = driver.id;
        }

        await incident.update(updates);

        if (state === "resolved" && context.trip.state === "interrupted") {
            const openIncidents = await models.Incident.findAll({
                where: { trip_id: context.trip.id, state: "open" }
            });
            if (openIncidents.length === 0) {
                await context.trip.update({ state: "in_progress" });
            }
        } else if (state === "open" && INTERRUPTING_TYPES.has(incident.incident_type)) {
            await context.trip.update({ state: "interrupted" });
        }

        await writeAudit(req, "incident.updated", "Incident", incident.id);
        return res.status(200).json({
            message: state === "resolved"
                ? "Incident resolved. Any replacement assignment has been applied and the trip may resume."
                : "Incident updated successfully.",
            incident,
            trip: context.trip
        });
    }));
}
