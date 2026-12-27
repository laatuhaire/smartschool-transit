import express from "express";
import authenticateToken from "../middleware/authenticateToken.js";
import { authorizeRoles } from "../middleware/authorizeRoles.js";
import enforceSchoolScope from "../middleware/enforceSchoolScope.js";

const MANAGERS = ["System Administrator", "Transport Administrator"];
const AVERAGE_SPEED_KMH = 25;

function distanceKm(a, b) {
    const radians = value => value * Math.PI / 180;
    const lat1 = radians(a.latitude);
    const lat2 = radians(b.latitude);
    const latDiff = radians(b.latitude - a.latitude);
    const lonDiff = radians(b.longitude - a.longitude);

    const value =
        Math.sin(latDiff / 2) ** 2 +
        Math.cos(lat1) * Math.cos(lat2) *
        Math.sin(lonDiff / 2) ** 2;

    return 6371 * 2 * Math.atan2(Math.sqrt(value), Math.sqrt(1 - value));
}

function timeToMinutes(value) {
    const parts = String(value).split(":").map(Number);
    return (parts[0] * 60) + parts[1];
}

function minutesToTime(value) {
    const normalized = ((Math.round(value) % 1440) + 1440) % 1440;
    const hours = String(Math.floor(normalized / 60)).padStart(2, "0");
    const minutes = String(normalized % 60).padStart(2, "0");
    return `${hours}:${minutes}:00`;
}

function travelMinutes(distance) {
    return Math.ceil((distance / AVERAGE_SPEED_KMH) * 60);
}

function bufferedTravelMinutes(distance, bufferPercent) {
    return Math.ceil(travelMinutes(distance) * (1 + (bufferPercent / 100)));
}

function routeTravelMinutes(points, bufferPercent) {
    let total = 0;

    for (let index = 1; index < points.length; index++) {
        total += bufferedTravelMinutes(
            distanceKm(points[index - 1], points[index]),
            bufferPercent
        );
    }

    return total;
}

function validTime(value) {
    return typeof value === "string" &&
        /^(?:[01]\d|2[0-3]):[0-5]\d(?::[0-5]\d)?$/.test(value);
}

function validCoordinates(point) {
    if (
        !point ||
        point.latitude === null ||
        point.latitude === undefined ||
        point.longitude === null ||
        point.longitude === undefined ||
        point.latitude === "" ||
        point.longitude === ""
    ) {
        return false;
    }

    const latitude = Number(point.latitude);
    const longitude = Number(point.longitude);

    return Number.isFinite(latitude) &&
        Number.isFinite(longitude) &&
        latitude >= -90 && latitude <= 90 &&
        longitude >= -180 && longitude <= 180;
}

function orderStops(students, school, direction) {
    const remaining = [...students].sort((a, b) => a.id - b.id);
    const ordered = [];
    let current = school;

    if (direction === "AM" && remaining.length) {
        // Morning collection begins at the farthest pickup and works back
        // toward school. Student ID resolves equal-distance ties.
        let farthestIndex = 0;
        let farthestDistance = distanceKm(school, remaining[0].pickup);

        for (let index = 1; index < remaining.length; index++) {
            const distance = distanceKm(school, remaining[index].pickup);

            if (
                distance > farthestDistance ||
                (distance === farthestDistance &&
                    remaining[index].id < remaining[farthestIndex].id)
            ) {
                farthestDistance = distance;
                farthestIndex = index;
            }
        }

        const [farthest] = remaining.splice(farthestIndex, 1);
        ordered.push(farthest);
        current = farthest.pickup;
    }

    while (remaining.length) {
        let nearestIndex = 0;
        let nearestDistance = distanceKm(current, remaining[0].pickup);

        for (let index = 1; index < remaining.length; index++) {
            const distance = distanceKm(current, remaining[index].pickup);

            if (
                distance < nearestDistance ||
                (distance === nearestDistance &&
                    remaining[index].id < remaining[nearestIndex].id)
            ) {
                nearestDistance = distance;
                nearestIndex = index;
            }
        }

        const [next] = remaining.splice(nearestIndex, 1);
        ordered.push(next);
        current = next.pickup;
    }

    return ordered;
}

function groupStudents(students, capacity, school) {
    const remaining = [...students].sort((a, b) => a.id - b.id);

    if (!remaining.length || capacity <= 0) {
        return [];
    }

    // Seed each group with the farthest remaining pickup from school.
    // Student ID is the deterministic tie-breaker for equal distances.
    let seedIndex = 0;
    let farthestDistance = distanceKm(school, remaining[0].pickup);

    for (let index = 1; index < remaining.length; index++) {
        const distance = distanceKm(school, remaining[index].pickup);

        if (
            distance > farthestDistance ||
            (distance === farthestDistance &&
                remaining[index].id < remaining[seedIndex].id)
        ) {
            farthestDistance = distance;
            seedIndex = index;
        }
    }

    const [seed] = remaining.splice(seedIndex, 1);
    const nearestFirst = remaining.sort((a, b) => {
        const distanceDifference =
            distanceKm(seed.pickup, a.pickup) -
            distanceKm(seed.pickup, b.pickup);

        return distanceDifference || (a.id - b.id);
    });

    return [seed, ...nearestFirst.slice(0, capacity - 1)];
}

function calculateRoute(ordered, school, direction, settings, vehicle) {
    const bufferPercent = Number(settings.planning_buffer_percent);
    const points = direction === "AM"
        ? [school, ...ordered.map(item => item.pickup), school]
        : [school, ...ordered.map(item => item.pickup)];

    const totalDistance = points.slice(1).reduce(
        (total, point, index) =>
            total + distanceKm(points[index], point),
        0
    );

    const dwellMinutes = Number(settings.dwell_seconds || 0) / 60;
    const totalTravelMinutes = routeTravelMinutes(points, bufferPercent);
    const estimatedMinutes = Math.ceil(
        totalTravelMinutes + (Math.max(0, ordered.length - 1) * dwellMinutes)
    );

    const startTime = timeToMinutes(
        direction === "AM"
            ? settings.earliest_pickup_time
            : settings.dismissal_time
    );

    let elapsedMinutes = 0;
    let previous = school;

    const stops = ordered.map((student, index) => {
        const legMinutes = bufferedTravelMinutes(
            distanceKm(previous, student.pickup),
            bufferPercent
        );

        elapsedMinutes += legMinutes;
        const plannedTime = startTime + elapsedMinutes;
        let rideMinutes;

        if (direction === "AM") {
            const remainingPoints = [
                student.pickup,
                ...ordered.slice(index + 1).map(item => item.pickup),
                school
            ];

            rideMinutes = routeTravelMinutes(remainingPoints, bufferPercent) +
                Math.ceil(Math.max(0, ordered.length - index - 1) * dwellMinutes);
        } else {
            const travelledPoints = [
                school,
                ...ordered.slice(0, index + 1).map(item => item.pickup)
            ];

            rideMinutes = routeTravelMinutes(travelledPoints, bufferPercent) +
                Math.ceil(index * dwellMinutes);
        }

        previous = student.pickup;

        const result = {
            student_id: student.id,
            sequence_number: index + 1,
            latitude: student.pickup.latitude,
            longitude: student.pickup.longitude,
            planned_time: minutesToTime(plannedTime),
            planned_ride_minutes: rideMinutes
        };

        elapsedMinutes += dwellMinutes;
        return result;
    });

    let arrivalWindow = null;

    if (direction === "AM") {
        const estimatedArrivalMinutes = startTime + estimatedMinutes;
        const arrivalWindowStart = timeToMinutes(settings.arrival_window_start);
        const arrivalWindowEnd = timeToMinutes(settings.arrival_window_end);

        arrivalWindow = {
            start: settings.arrival_window_start,
            end: settings.arrival_window_end,
            estimated_school_arrival_time: minutesToTime(estimatedArrivalMinutes),
            violated: estimatedArrivalMinutes < arrivalWindowStart ||
                estimatedArrivalMinutes > arrivalWindowEnd
        };
    }

    return {
        distance_km: Number(totalDistance.toFixed(2)),
        estimated_minutes: estimatedMinutes,
        estimated_fuel_l: Number(
            (totalDistance / Number(vehicle.km_per_litre)).toFixed(2)
        ),
        arrival_window: arrivalWindow,
        stops
    };
}

function createPlanningRouter(models) {
    const router = express.Router();

    router.use((req, res, next) => {
        req.models = models;
        next();
    });

    router.use("/plans", authenticateToken, authorizeRoles(...MANAGERS), enforceSchoolScope);
    router.use("/routes", authenticateToken, authorizeRoles(...MANAGERS), enforceSchoolScope);

    function resolveSchoolId(req, suppliedId) {
        if (req.auth.role === "System Administrator") {
            const id = Number(suppliedId);
            return Number.isInteger(id) && id > 0 ? id : null;
        }

        return Number(req.auth.school_id);
    }

    router.get("/plans", async (req, res) => {
        try {
            const schoolId = resolveSchoolId(req, req.query.school_id);

            if (!schoolId) {
                return res.status(400).json({ message: "A valid school_id is required." });
            }

            const plans = await models.Plan.findAll({
                where: { school_id: schoolId },
                order: [["created_at", "DESC"]]
            });

            return res.json({ plans });
        } catch (error) {
            return res.status(500).json({ message: "Unable to retrieve plans." });
        }
    });

    router.post("/plans/generate", async (req, res) => {
        try {
            const { direction, effective_from } = req.body;
            const schoolId = resolveSchoolId(req, req.body.school_id);

            if (!schoolId) {
                return res.status(400).json({ message: "A valid school_id is required." });
            }

            if (!["AM", "PM"].includes(direction)) {
                return res.status(400).json({ message: "direction must be AM or PM." });
            }

            if (
                typeof effective_from !== "string" ||
                !/^\d{4}-\d{2}-\d{2}$/.test(effective_from) ||
                Number.isNaN(Date.parse(`${effective_from}T00:00:00Z`))
            ) {
                return res.status(400).json({
                    message: "effective_from must be a valid date in YYYY-MM-DD format."
                });
            }

            const school = await models.School.findByPk(schoolId);
            if (!school) {
                return res.status(404).json({ message: "School not found." });
            }

            if (!validCoordinates(school)) {
                return res.status(400).json({
                    message: "School coordinates must contain valid latitude and longitude values."
                });
            }

            const settings = await models.SchoolSetting.findOne({
                where: { school_id: schoolId }
            });

            if (!settings) {
                return res.status(400).json({
                    message: "School settings must be configured before generating routes."
                });
            }

            const validPlanningSettings =
                Number.isInteger(Number(settings.planning_buffer_percent)) &&
                Number(settings.planning_buffer_percent) >= 0 &&
                Number.isFinite(Number(settings.dwell_seconds)) &&
                Number(settings.dwell_seconds) >= 0 &&
                Number.isFinite(Number(settings.ride_limit_minutes)) &&
                Number(settings.ride_limit_minutes) > 0 &&
                validTime(settings.earliest_pickup_time) &&
                validTime(settings.arrival_window_start) &&
                validTime(settings.arrival_window_end) &&
                validTime(settings.dismissal_time) &&
                timeToMinutes(settings.arrival_window_end) >
                    timeToMinutes(settings.arrival_window_start);

            if (!validPlanningSettings) {
                return res.status(400).json({
                    message: "School planning settings contain invalid times, ride limits, dwell values or planning buffer."
                });
            }

            const [students, pickupPoints, vehicles, absences] = await Promise.all([
                models.Student.findAll({
                    where: { school_id: schoolId, status: "active" }
                }),
                models.PickupPoint.findAll({ where: { is_active: true } }),
                models.Vehicle.findAll({
                    where: { school_id: schoolId, status: "active" }
                }),
                models.Absence.findAll({
                    where: { absence_date: effective_from }
                })
            ]);

            const absentIds = new Set(absences.map(item => Number(item.student_id)));
            const pickupByStudent = new Map();

            for (const point of pickupPoints) {
                pickupByStudent.set(Number(point.student_id), point);
            }

            const invalidPickupStudentIds = students
                .filter(student =>
                    !absentIds.has(Number(student.id)) &&
                    pickupByStudent.has(Number(student.id)) &&
                    !validCoordinates(pickupByStudent.get(Number(student.id)))
                )
                .map(student => Number(student.id));

            if (invalidPickupStudentIds.length) {
                return res.status(400).json({
                    message: "One or more eligible students have invalid pickup coordinates.",
                    invalid_student_ids: invalidPickupStudentIds
                });
            }

            const eligibleStudents = students
                .filter(student =>
                    !absentIds.has(Number(student.id)) &&
                    pickupByStudent.has(Number(student.id))
                )
                .map(student => {
                    const point = pickupByStudent.get(Number(student.id));

                    return {
                        id: Number(student.id),
                        ride_limit_minutes: Number(
                            student.ride_limit_minutes || settings.ride_limit_minutes
                        ),
                        pickup: {
                            latitude: Number(point.latitude),
                            longitude: Number(point.longitude)
                        }
                    };
                });

            if (!eligibleStudents.length) {
                return res.status(400).json({
                    message: "No active students with active pickup points are available for this date."
                });
            }

            // This pre-check is an estimate only: it uses straight-line distance and
            // the documented average speed, not a road-network route.
            const rideLimitPrecheck = eligibleStudents.map(student => {
                const directDistance = distanceKm(school, student.pickup);
                const directRideMinutes = travelMinutes(directDistance);
                const rideLimitMinutes = Number(student.ride_limit_minutes);

                return {
                    student_id: student.id,
                    direct_distance_km: Number(directDistance.toFixed(2)),
                    direct_ride_minutes: directRideMinutes,
                    ride_limit_minutes: rideLimitMinutes,
                    exceeds_ride_limit: directRideMinutes > rideLimitMinutes
                };
            });

            const availableVehicles = vehicles
                .filter(vehicle =>
                    Number(vehicle.passenger_seats) > 0 &&
                    Number(vehicle.km_per_litre) > 0
                )
                .sort((a, b) => Number(a.id) - Number(b.id));

            const totalCapacity = availableVehicles.reduce(
                (total, vehicle) => total + Number(vehicle.passenger_seats),
                0
            );

            if (!availableVehicles.length || totalCapacity < eligibleStudents.length) {
                return res.status(400).json({
                    message: "There are not enough active vehicle seats for all eligible students.",
                    eligible_students: eligibleStudents.length,
                    available_seats: totalCapacity,
                    capacity_shortfall: Math.max(0, eligibleStudents.length - totalCapacity),
                    unassigned_student_ids: eligibleStudents.map(student => student.id)
                });
            }

            const plan = await models.Plan.create({
                school_id: schoolId,
                direction,
                status: "draft",
                effective_from,
                effective_until: null,
                is_valid: false,
                created_at: new Date()
            });

            let remainingStudents = [...eligibleStudents];
            const createdRoutes = [];

            for (const vehicle of availableVehicles) {
                if (!remainingStudents.length) break;

                const capacity = Number(vehicle.passenger_seats);
                const group = groupStudents(
                    remainingStudents,
                    capacity,
                    school
                );

                const groupIds = new Set(group.map(student => student.id));
                remainingStudents = remainingStudents.filter(
                    student => !groupIds.has(student.id)
                );

                const ordered = orderStops(group, school, direction);
                const calculation = calculateRoute(
                    ordered,
                    school,
                    direction,
                    settings,
                    vehicle
                );

                const route = await models.Route.create({
                    plan_id: plan.id,
                    vehicle_id: vehicle.id,
                    seats_used: ordered.length,
                    distance_km: calculation.distance_km,
                    estimated_minutes: calculation.estimated_minutes,
                    estimated_fuel_l: calculation.estimated_fuel_l
                });

                const rideLimit = Number(settings.ride_limit_minutes);
                const savedStops = [];

                for (const stop of calculation.stops) {
                    const student = ordered.find(
                        item => item.id === stop.student_id
                    );

                    const savedStop = await models.RouteStop.create({
                        route_id: route.id,
                        ...stop
                    });

                    const effectiveRideLimit = Math.min(
                        rideLimit,
                        Number(student.ride_limit_minutes)
                    );

                    savedStops.push({
                        ...savedStop.toJSON(),
                        ride_limit_minutes: effectiveRideLimit,
                        exceeds_ride_limit:
                            stop.planned_ride_minutes > effectiveRideLimit
                    });
                }

                createdRoutes.push({
                    ...route.toJSON(),
                    stops: savedStops,
                    arrival_window: calculation.arrival_window
                });
            }

            return res.status(201).json({
                message: "Proposed route plan generated.",
                plan: plan.toJSON(),
                routes: createdRoutes,
                ride_limit_precheck: {
                    method: "Haversine straight-line distance",
                    students: rideLimitPrecheck,
                    exceeded_count: rideLimitPrecheck.filter(item => item.exceeds_ride_limit).length
                },
                estimates: {
                    method: "Haversine straight-line distance",
                    assumed_average_speed_kmh: AVERAGE_SPEED_KMH,
                    road_distance_warning:
                        "Distances and travel times are estimates, not road-route measurements."
                }
            });
        } catch (error) {
            console.error("Route plan generation failed:", error);
            return res.status(500).json({
                message: "Unable to generate the route plan."
            });
        }
    });

    router.get("/plans/:planId", async (req, res) => {
        try {
            const planId = Number(req.params.planId);

            if (!Number.isInteger(planId) || planId <= 0) {
                return res.status(400).json({ message: "Invalid plan ID." });
            }

            const plan = await models.Plan.findByPk(planId);

            if (!plan) {
                return res.status(404).json({ message: "Plan not found." });
            }

            if (
                req.auth.role !== "System Administrator" &&
                Number(plan.school_id) !== Number(req.auth.school_id)
            ) {
                return res.status(403).json({ message: "Access denied." });
            }

            const routes = await models.Route.findAll({
                where: { plan_id: planId }
            });

            const result = [];

            for (const route of routes) {
                const stops = await models.RouteStop.findAll({
                    where: { route_id: route.id },
                    order: [["sequence_number", "ASC"]]
                });

                result.push({
                    ...route.toJSON(),
                    stops: stops.map(stop => stop.toJSON())
                });
            }

            return res.json({ plan: plan.toJSON(), routes: result });
        } catch (error) {
            return res.status(500).json({ message: "Unable to retrieve the plan." });
        }
    });

    router.patch("/routes/:routeId/stops/order", async (req, res) => {
        try {
            const routeId = Number(req.params.routeId);
            const { student_ids } = req.body;

            if (!Number.isInteger(routeId) || routeId <= 0) {
                return res.status(400).json({ message: "Invalid route ID." });
            }

            if (
                !Array.isArray(student_ids) ||
                !student_ids.length ||
                student_ids.some(id => !Number.isInteger(Number(id))) ||
                new Set(student_ids.map(Number)).size !== student_ids.length
            ) {
                return res.status(400).json({
                    message: "student_ids must be a non-empty array of unique student IDs."
                });
            }

            const route = await models.Route.findByPk(routeId);

            if (!route) {
                return res.status(404).json({ message: "Route not found." });
            }

            const plan = await models.Plan.findByPk(route.plan_id);

            if (!plan) {
                return res.status(404).json({ message: "Plan not found." });
            }

            if (
                req.auth.role !== "System Administrator" &&
                Number(plan.school_id) !== Number(req.auth.school_id)
            ) {
                return res.status(403).json({ message: "Access denied." });
            }

            const stops = await models.RouteStop.findAll({
                where: { route_id: routeId }
            });

            const existingIds = stops.map(stop => Number(stop.student_id));
            const requestedIds = student_ids.map(Number);

            if (
                existingIds.length !== requestedIds.length ||
                !existingIds.every(id => requestedIds.includes(id))
            ) {
                return res.status(400).json({
                    message: "The new order must contain every existing route student exactly once."
                });
            }

            for (let index = 0; index < requestedIds.length; index++) {
                const stop = stops.find(
                    item => Number(item.student_id) === requestedIds[index]
                );

                await stop.update({ sequence_number: index + 1 });
            }

            const updatedStops = await models.RouteStop.findAll({
                where: { route_id: routeId },
                order: [["sequence_number", "ASC"]]
            });

            return res.json({
                message: "Route stop order updated.",
                route_id: routeId,
                stops: updatedStops.map(stop => stop.toJSON())
            });
        } catch (error) {
            return res.status(500).json({ message: "Unable to update route stop order." });
        }
    });


    // Review and approve a generated plan.
    router.patch("/plans/:planId/approve", async (req, res) => {
        try {
            const plan = await models.Plan.findByPk(req.params.planId);

            if (!plan) {
                return res.status(404).json({ message: "Plan not found." });
            }

            if (
                req.auth.role !== "System Administrator" &&
                Number(plan.school_id) !== Number(req.auth.school_id)
            ) {
                return res.status(403).json({ message: "You cannot access this school's plan." });
            }

            if (plan.status !== "draft") {
                return res.status(409).json({ message: "Only draft plans can be approved." });
            }

            const planRoutes = await models.Route.findAll({
                where: { plan_id: plan.id }
            });
            const matchingRoutes = planRoutes.filter(
                route => Number(route.plan_id) === Number(plan.id)
            );

            if (matchingRoutes.length === 0) {
                return res.status(409).json({
                    message: "A plan must contain at least one route before approval."
                });
            }

            for (const route of matchingRoutes) {
                const routeStops = await models.RouteStop.findAll({
                    where: { route_id: route.id }
                });
                const matchingStops = routeStops.filter(
                    stop => Number(stop.route_id) === Number(route.id)
                );

                if (matchingStops.length === 0) {
                    return res.status(409).json({
                        message: "Every route must contain at least one stop before approval."
                    });
                }
            }

            const approvalResult = await models.Plan.sequelize.transaction(async transaction => {
                const lockedPlan = await models.Plan.findByPk(plan.id, {
                    transaction,
                    lock: transaction.LOCK.UPDATE
                });

                if (!lockedPlan || lockedPlan.status !== "draft") {
                    return {
                        status: 409,
                        message: "The plan is no longer a draft and cannot be approved."
                    };
                }

                const allPlans = await models.Plan.findAll({
                    where: {
                        school_id: lockedPlan.school_id,
                        direction: lockedPlan.direction
                    },
                    transaction,
                    lock: transaction.LOCK.UPDATE
                });

                const previousPlans = allPlans.filter(previous =>
                    Number(previous.id) !== Number(lockedPlan.id) &&
                    Number(previous.school_id) === Number(lockedPlan.school_id) &&
                    previous.direction === lockedPlan.direction &&
                    previous.status === "approved" &&
                    previous.is_valid === true
                );

                const newStart = new Date(String(lockedPlan.effective_from) + "T00:00:00.000Z");

                if (Number.isNaN(newStart.getTime())) {
                    return {
                        status: 400,
                        message: "The plan effective date is invalid."
                    };
                }

                for (const previous of previousPlans) {
                    const previousStart = new Date(
                        String(previous.effective_from) + "T00:00:00.000Z"
                    );

                    if (
                        Number.isNaN(previousStart.getTime()) ||
                        previousStart >= newStart
                    ) {
                        return {
                            status: 409,
                            message: "The new plan must start after the currently approved plan."
                        };
                    }
                }

                const dayBefore = new Date(newStart);
                dayBefore.setUTCDate(dayBefore.getUTCDate() - 1);
                const previousEnd = dayBefore.toISOString().slice(0, 10);

                for (const previous of previousPlans) {
                    await previous.update({
                        status: "superseded",
                        is_valid: false,
                        effective_until: previousEnd
                    }, { transaction });
                }

                await lockedPlan.update({
                    status: "approved",
                    is_valid: true,
                    effective_until: null
                }, { transaction });

                return {
                    status: 200,
                    plan: lockedPlan
                };
            });

            if (approvalResult.status !== 200) {
                return res.status(approvalResult.status).json({
                    message: approvalResult.message
                });
            }

            return res.json({
                message: "Plan approved successfully.",
                plan: approvalResult.plan
            });
        } catch (error) {
            return res.status(500).json({
                message: "Unable to approve the plan.",
                error: error.message
            });
        }
    });

    // Reject a generated plan.
    router.patch("/plans/:planId/reject", async (req, res) => {
        try {
            const plan = await models.Plan.findByPk(req.params.planId);

            if (!plan) {
                return res.status(404).json({ message: "Plan not found." });
            }

            if (
                req.auth.role !== "System Administrator" &&
                Number(plan.school_id) !== Number(req.auth.school_id)
            ) {
                return res.status(403).json({ message: "You cannot access this school's plan." });
            }

            if (plan.status !== "draft") {
                return res.status(409).json({ message: "Only draft plans can be rejected." });
            }

            await plan.update({
                status: "rejected",
                is_valid: false
            });

            return res.json({
                message: "Plan rejected successfully.",
                plan
            });
        } catch (error) {
            return res.status(500).json({
                message: "Unable to reject the plan.",
                error: error.message
            });
        }
    });

    // Return the retained plans for the same school and direction.
    router.get("/plans/:planId/history", async (req, res) => {
        try {
            const plan = await models.Plan.findByPk(req.params.planId);

            if (!plan) {
                return res.status(404).json({ message: "Plan not found." });
            }

            if (
                req.auth.role !== "System Administrator" &&
                Number(plan.school_id) !== Number(req.auth.school_id)
            ) {
                return res.status(403).json({ message: "You cannot access this school's plan." });
            }

            const allPlans = await models.Plan.findAll({
                where: {
                    school_id: plan.school_id,
                    direction: plan.direction
                },
                order: [["created_at", "DESC"]]
            });

            const history = allPlans
                .filter(item =>
                    Number(item.school_id) === Number(plan.school_id) &&
                    item.direction === plan.direction
                )
                .sort((a, b) =>
                    new Date(b.created_at) - new Date(a.created_at)
                );

            return res.json({ plans: history });
        } catch (error) {
            return res.status(500).json({
                message: "Unable to retrieve plan history.",
                error: error.message
            });
        }
    });
    return router;
}

export default createPlanningRouter;
