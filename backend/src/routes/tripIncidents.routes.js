import {
    asyncHandler,
    requireManager,
    getTripContext,
    canAccessTrip,
    writeAudit,
    DRIVER_ROLE,
} from "../services/tripAccess.js";

export default function registerTripIncidentRoutes(router) {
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
            reported_by: req.auth.id,
            reported_at: new Date(),
            state: "open",
            outcome: null,
            resolved_by: null,
            resolved_at: null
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
            outcome: state === "resolved" ? outcome.trim() : null,
            resolved_by: state === "resolved" ? req.auth.id : null,
            resolved_at: state === "resolved" ? new Date() : null
        });
    
        await writeAudit(req, "incident.updated", "Incident", incident.id);
    
        return res.status(200).json({
            message: "Incident updated successfully.",
            incident
        });
    }));
}
