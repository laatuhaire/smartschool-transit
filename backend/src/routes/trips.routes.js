import express from "express";
import authenticateToken from "../middleware/authenticateToken.js";
import {
    asyncHandler,
    canAccessTrip,
    getDriverProfile,
    getTripContext,
    isManager,
    requireManager,
    validDate,
    writeAudit,
    DRIVER_ROLE,
} from "../services/tripAccess.js";
import registerTripLifecycleRoutes from "./tripLifecycle.routes.js";
import registerTripIncidentRoutes from "./tripIncidents.routes.js";

const router = express.Router();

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

    const routeStops = await req.models.RouteStop.findAll();
    const departureByRoute = new Map();

    for (const stop of routeStops) {
        const routeId = Number(stop.route_id);
        const current = departureByRoute.get(routeId);
        if (!current || Number(stop.sequence_number) < Number(current.sequence_number)) {
            departureByRoute.set(routeId, stop);
        }
    }

    const tripsWithSchedule = trips.map(trip => {
        const firstStop = departureByRoute.get(Number(trip.route_id));
        return {
            ...trip.toJSON(),
            scheduled_departure_time: firstStop?.planned_time ?? null
        };
    });

    return res.status(200).json({ trips: tripsWithSchedule });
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

    if (typeof vehicle.status !== "string" || vehicle.status.trim().toLowerCase() !== "active") {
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

    const [stopEvents, routeStops, incidents] = await Promise.all([
        models.StopEvent.findAll({
            where: { trip_id: context.trip.id }
        }),
        models.RouteStop.findAll({
            where: { route_id: context.route.id },
            order: [["sequence_number", "ASC"]]
        }),
        models.Incident.findAll({
            where: { trip_id: context.trip.id }
        })
    ]);

    const trip = {
        ...context.trip.toJSON(),
        scheduled_departure_time: routeStops[0]?.planned_time ?? null
    };

    return res.status(200).json({
        trip,
        route: context.route,
        direction: context.plan.direction,
        safetyCheck,
        routeStops,
        stopEvents,
        incidents
    });
}));

/*
 * POST /trips/:tripId/safety-check
 * The assigned driver records the pre-trip declaration.
 */

registerTripLifecycleRoutes(router);
registerTripIncidentRoutes(router);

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
