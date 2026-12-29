import express from "express";
import authenticateToken from "../middleware/authenticateToken.js";

const router = express.Router();
const MANAGER_ROLES = ["System Administrator", "Transport Administrator"];

const asyncHandler = handler => (req, res, next) =>
    Promise.resolve(handler(req, res, next)).catch(next);

function managerOnly(req, res, next) {
    if (!MANAGER_ROLES.includes(req.auth.role)) {
        return res.status(403).json({
            message: "You are not permitted to access management reports."
        });
    }
    next();
}

function validDate(value) {
    if (!value) return true;
    if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
        return false;
    }

    const [year, month, day] = value.split("-").map(Number);
    const date = new Date(Date.UTC(year, month - 1, day));

    return date.getUTCFullYear() === year &&
        date.getUTCMonth() === month - 1 &&
        date.getUTCDate() === day;
}

function matchesDate(value, from, to) {
    if (!value) return false;
    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return false;

    if (from && date < new Date(`${from}T00:00:00.000Z`)) return false;

    if (to && date >= new Date(
        new Date(`${to}T00:00:00.000Z`).getTime() + 86400000
    )) return false;

    return true;
}

async function getTripContext(models, tripId) {
    const trip = await models.Trip.findByPk(tripId);
    if (!trip) return null;

    const route = await models.Route.findByPk(trip.route_id);
    if (!route) return null;

    const plan = await models.Plan.findByPk(route.plan_id);
    if (!plan) return null;

    return { trip, route, plan };
}

function belongsToAuthorisedSchool(req, context) {
    return req.auth.role === "System Administrator" ||
        Number(context.plan.school_id) === Number(req.auth.school_id);
}

export default function createReportsRouter(models, AuditEntryModel) {
    const reports = express.Router();

    reports.use((req, res, next) => {
        req.models = models;
        req.auditEntryModel = AuditEntryModel;
        next();
    });
    reports.use(authenticateToken);
    reports.use(managerOnly);

    /*
     * GET /reports/trips
     * Filters: from, to, status
     */
    reports.get("/reports/trips", asyncHandler(async (req, res) => {
        const { from, to, status } = req.query;

        if (!validDate(from) || !validDate(to)) {
            return res.status(400).json({
                message: "Dates must use YYYY-MM-DD format."
            });
        }

        if (from && to && from > to) {
            return res.status(400).json({
                message: "The from date cannot be after the to date."
            });
        }

        const allTrips = await models.Trip.findAll();
        const trips = [];

        for (const trip of allTrips) {
            const context = await getTripContext(models, trip.id);

            if (!context || !belongsToAuthorisedSchool(req, context)) {
                continue;
            }

            if (status && trip.state !== status) continue;
            if (from || to) {
                if (!matchesDate(trip.trip_date, from, to)) continue;
            }

            trips.push(trip);
        }

        return res.status(200).json({
            count: trips.length,
            filters: { from: from || null, to: to || null, status: status || null },
            trips
        });
    }));

    /*
     * GET /reports/incidents
     * Filters: from, to, state
     */
    reports.get("/reports/incidents", asyncHandler(async (req, res) => {
        const { from, to, state } = req.query;

        if (!validDate(from) || !validDate(to)) {
            return res.status(400).json({
                message: "Dates must use YYYY-MM-DD format."
            });
        }

        if (from && to && from > to) {
            return res.status(400).json({
                message: "The from date cannot be after the to date."
            });
        }

        if (state && !["open", "resolved"].includes(state)) {
            return res.status(400).json({
                message: "state must be open or resolved."
            });
        }

        const allTrips = await models.Trip.findAll();
        const incidents = [];

        for (const trip of allTrips) {
            const context = await getTripContext(models, trip.id);

            if (!context || !belongsToAuthorisedSchool(req, context)) {
                continue;
            }

            const tripIncidents = await models.Incident.findAll({
                where: { trip_id: trip.id }
            });

            for (const incident of tripIncidents) {
                if (state && incident.state !== state) continue;
                if (from || to) {
                    if (!matchesDate(incident.reported_at, from, to)) continue;
                }

                incidents.push(incident);
            }
        }

        return res.status(200).json({
            count: incidents.length,
            filters: { from: from || null, to: to || null, state: state || null },
            incidents
        });
    }));

    /*
     * GET /reports/audit
     * Audit entries are scoped through their associated trip.
     */
    reports.get("/reports/audit", asyncHandler(async (req, res) => {
        if (!AuditEntryModel) {
            return res.status(503).json({
                message: "Audit reporting is not configured."
            });
        }

        const { from, to, entity, action, trip_id } = req.query;

        if (!validDate(from) || !validDate(to)) {
            return res.status(400).json({
                message: "Dates must use YYYY-MM-DD format."
            });
        }

        if (from && to && from > to) {
            return res.status(400).json({
                message: "The from date cannot be after the to date."
            });
        }

        const requestedTripId = trip_id === undefined ? null : Number(trip_id);

        if (trip_id !== undefined) {
            if (!/^[1-9]\d*$/.test(String(trip_id)) || !Number.isSafeInteger(requestedTripId)) {
                return res.status(400).json({
                    message: "trip_id must be a positive integer."
                });
            }

            const requestedTrip = await getTripContext(models, requestedTripId);
            if (!requestedTrip || !belongsToAuthorisedSchool(req, requestedTrip)) {
                return res.status(404).json({
                    message: "Trip not found."
                });
            }
        }

        const auditQuery = {};

        if (entity) auditQuery.entity = entity;
        if (action) auditQuery.action = action;

        const timeFilter = {};

        if (from) {
            timeFilter.$gte = new Date(`${from}T00:00:00.000Z`);
        }

        if (to) {
            timeFilter.$lt = new Date(
                new Date(`${to}T00:00:00.000Z`).getTime() + 86400000
            );
        }

        if (Object.keys(timeFilter).length > 0) {
            auditQuery.time = timeFilter;
        }

        const entries = await AuditEntryModel.find(auditQuery)
            .sort({ time: -1 })
            .limit(0);
        const authorisedEntries = [];

        for (const entry of entries) {
            if (entity && entry.entity !== entity) continue;
            if (action && entry.action !== action) continue;

            if (requestedTripId !== null) {
                if (entry.entity === "Trip") {
                    if (Number(entry.entity_id) !== requestedTripId) continue;
                } else if (entry.entity === "Incident") {
                    const historyIncident = await models.Incident.findByPk(entry.entity_id);
                    if (!historyIncident || Number(historyIncident.trip_id) !== requestedTripId) continue;
                } else {
                    continue;
                }
            }
            if (from || to) {
                if (!matchesDate(entry.time, from, to)) continue;
            }

            if (entry.entity !== "Trip" && entry.entity !== "Incident") {
                if (req.auth.role !== "System Administrator") continue;
                authorisedEntries.push(entry);
                continue;
            }

            let tripId = entry.entity_id;

            if (entry.entity === "Incident") {
                const incident = await models.Incident.findByPk(entry.entity_id);
                if (!incident) continue;
                tripId = incident.trip_id;
            }

            const context = await getTripContext(models, tripId);

            if (context && belongsToAuthorisedSchool(req, context)) {
                authorisedEntries.push(entry);
            }
        }

        return res.status(200).json({
            count: authorisedEntries.length,
            entries: authorisedEntries
        });
    }));

    return reports;
}
