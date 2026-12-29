import express from "express";
import { rateLimit } from "express-rate-limit";
import authenticateToken from "../middleware/authenticateToken.js";
import LocationPoint from "../models/locationPoint.js";

const asyncHandler = handler =>
    (req, res, next) => Promise.resolve(handler(req, res, next)).catch(next);

const STALE_AFTER_SECONDS = 60;
const MANAGER_ROLES = ["Transport Administrator", "System Administrator"];

async function getTripContext(models, tripId) {
    const trip = await models.Trip.findByPk(tripId);
    if (!trip) return null;

    const route = await models.Route.findByPk(trip.route_id);
    if (!route) return null;

    const plan = await models.Plan.findByPk(route.plan_id);
    if (!plan) return null;

    return { trip, route, plan };
}

async function getDriverProfile(models, userId) {
    return models.Driver.findOne({
        where: { user_id: userId }
    });
}

function validPositiveId(value) {
    return /^\d+$/.test(String(value)) && Number(value) > 0;
}

function validCoordinate(value, min, max) {
    return typeof value === "number" &&
        Number.isFinite(value) &&
        value >= min &&
        value <= max;
}

function optionalNonNegativeNumber(value) {
    return value === null ||
        value === undefined ||
        (typeof value === "number" &&
            Number.isFinite(value) &&
            value >= 0);
}

function validDeviceTime(value) {
    if (typeof value !== "string" || value.trim() === "") {
        return false;
    }

    return !Number.isNaN(Date.parse(value));
}

export default function createGpsRouter(
    models,
    LocationPointModel = LocationPoint
) {
    const router = express.Router();

    // Authentication reads req.models, so inject models first.
    router.use((req, res, next) => {
        req.models = models;
        next();
    });

    router.use(rateLimit({
        windowMs: 60 * 1000,
        limit: 120,
        standardHeaders: "draft-8",
        legacyHeaders: false
    }));

    router.use(authenticateToken);

    /*
     * POST /trips/:tripId/location
     * A driver can submit GPS only for their assigned, active trip.
     */
    router.post("/trips/:tripId/location", asyncHandler(async (req, res) => {
        if (!validPositiveId(req.params.tripId)) {
            return res.status(400).json({
                message: "A valid trip ID is required."
            });
        }

        if (req.auth.role !== "Driver") {
            return res.status(403).json({
                message: "Only assigned drivers can submit vehicle GPS locations."
            });
        }

        const { latitude, longitude, accuracy_m, speed, device_time } =
            req.body ?? {};

        if (!validCoordinate(latitude, -90, 90)) {
            return res.status(400).json({
                message: "latitude must be a valid number between -90 and 90."
            });
        }

        if (!validCoordinate(longitude, -180, 180)) {
            return res.status(400).json({
                message: "longitude must be a valid number between -180 and 180."
            });
        }

        if (!optionalNonNegativeNumber(accuracy_m)) {
            return res.status(400).json({
                message: "accuracy_m must be a non-negative number or null."
            });
        }

        if (!optionalNonNegativeNumber(speed)) {
            return res.status(400).json({
                message: "speed must be a non-negative number or null."
            });
        }

        if (!validDeviceTime(device_time)) {
            return res.status(400).json({
                message: "device_time must be a valid date-time string."
            });
        }

        const context = await getTripContext(
            models,
            Number(req.params.tripId)
        );

        if (!context) {
            return res.status(404).json({
                message: "Trip not found."
            });
        }

        const driver = await getDriverProfile(models, req.auth.id);

        if (!driver ||
            Number(driver.id) !== Number(context.trip.driver_id) ||
            Number(context.plan.school_id) !== Number(req.auth.school_id)) {
            return res.status(403).json({
                message: "You are not assigned to this trip."
            });
        }

        if (context.trip.state !== "in_progress") {
            return res.status(409).json({
                message: "GPS updates are only accepted while the trip is in progress."
            });
        }

        const location = await LocationPointModel.create({
            trip_id: Number(context.trip.id),
            latitude,
            longitude,
            accuracy_m: accuracy_m ?? null,
            speed: speed ?? null,
            device_time: new Date(device_time),
            received_at: new Date()
        });

        return res.status(201).json({
            message: "GPS location received successfully.",
            location
        });
    }));

    /*
     * GET /trips/:tripId/location
     * System administrators, same-school transport administrators,
     * and the assigned driver can view the latest recorded position.
     */
    router.get("/trips/:tripId/location", asyncHandler(async (req, res) => {
        if (!validPositiveId(req.params.tripId)) {
            return res.status(400).json({
                message: "A valid trip ID is required."
            });
        }

        const context = await getTripContext(
            models,
            Number(req.params.tripId)
        );

        if (!context) {
            return res.status(404).json({
                message: "Trip not found."
            });
        }

        let authorised = false;

        if (req.auth.role === "System Administrator") {
            authorised = true;
        } else if (req.auth.role === "Transport Administrator") {
            authorised =
                Number(context.plan.school_id) === Number(req.auth.school_id);
        } else if (req.auth.role === "Driver") {
            const driver = await getDriverProfile(models, req.auth.id);

            authorised = Boolean(
                driver &&
                Number(driver.id) === Number(context.trip.driver_id) &&
                Number(context.plan.school_id) === Number(req.auth.school_id)
            );
        }

        if (!authorised) {
            return res.status(403).json({
                message: "You are not permitted to view this trip's GPS location."
            });
        }

        const latest = await LocationPointModel
            .findOne({ trip_id: Number(context.trip.id) })
            .sort({ received_at: -1 });

        if (!latest) {
            return res.status(200).json({
                trip_id: Number(context.trip.id),
                location: null,
                is_stale: true,
                message: "No GPS location has been received for this trip."
            });
        }

        const location = typeof latest.toObject === "function"
            ? latest.toObject()
            : latest;

        const receivedAt = location.received_at
            ? new Date(location.received_at).getTime()
            : null;

        const ageSeconds = receivedAt === null
            ? null
            : Math.max(0, Math.floor((Date.now() - receivedAt) / 1000));

        return res.status(200).json({
            trip_id: Number(context.trip.id),
            location,
            age_seconds: ageSeconds,
            stale_after_seconds: STALE_AFTER_SECONDS,
            is_stale: ageSeconds === null ||
                ageSeconds > STALE_AFTER_SECONDS
        });
    }));

    return router;
}
