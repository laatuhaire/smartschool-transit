import express from "express";
import authenticateToken from "../middleware/authenticateToken.js";
import { authorizeRoles } from "../middleware/authorizeRoles.js";

const router = express.Router();

export default function createGuardianRouter(models) {
    const guardianRouter = express.Router();

    const authenticateGuardian = [
        (req, res, next) => {
            req.models = models;
            next();
        },
        authenticateToken,
        authorizeRoles("Parent/Guardian")
    ];

    async function findLinkedStudent(req, studentId) {
        const id = Number(studentId);
        if (!Number.isInteger(id) || id <= 0) return null;

        const link = await models.StudentGuardian.findOne({
            where: {
                guardian_id: req.auth.guardian_id,
                student_id: id
            }
        });

        if (!link) return null;

        return models.Student.findOne({
            where: {
                id,
                school_id: req.auth.school_id
            }
        });
    }

    function validCoordinates(latitude, longitude) {
        return typeof latitude === "number" &&
            Number.isFinite(latitude) && latitude >= -90 && latitude <= 90 &&
            typeof longitude === "number" &&
            Number.isFinite(longitude) && longitude >= -180 && longitude <= 180;
    }

    async function findStudentJourney(req, studentId) {
        const routeStops = await models.RouteStop.findAll({
            where: { student_id: studentId },
            order: [["id", "DESC"]]
        });

        const candidates = [];

        for (const routeStop of routeStops) {
            const route = await models.Route.findByPk(routeStop.route_id);
            if (!route) continue;

            const plan = await models.Plan.findByPk(route.plan_id);
            if (!plan || Number(plan.school_id) !== Number(req.auth.school_id)) {
                continue;
            }

            const trips = await models.Trip.findAll({
                where: { route_id: route.id },
                order: [["trip_date", "DESC"], ["id", "DESC"]]
            });

            if (trips.length) {
                candidates.push({
                    trip: trips[0],
                    routeStop,
                    direction: plan.direction
                });
            }
        }

        const tripPriority = state => ({
            interrupted: 0,
            in_progress: 1,
            scheduled: 2,
            completed: 3,
            cancelled: 4
        }[state] ?? 4);

        candidates.sort((a, b) =>
            tripPriority(a.trip.state) - tripPriority(b.trip.state) ||
            String(b.trip.trip_date).localeCompare(String(a.trip.trip_date)) ||
            Number(b.trip.id) - Number(a.trip.id)
        );

        const latest = candidates[0];
        if (!latest) return null;

        const event = await models.StopEvent.findOne({
            where: {
                trip_id: latest.trip.id,
                student_id: studentId
            },
            order: [["server_time", "DESC"]]
        });

        const incidents = typeof models.Incident?.findAll === "function"
            ? await models.Incident.findAll({ where: { trip_id: latest.trip.id } })
            : [];
        const serviceNotices = incidents
            .filter(incident => incident.guardian_message)
            .map(incident => ({
                incident_type: incident.incident_type,
                message: incident.guardian_message,
                estimated_delay_minutes: incident.estimated_delay_minutes ?? null,
                state: incident.state,
                reported_at: incident.reported_at
            }));

        let statusLabel = "Trip scheduled";
        if (latest.trip.state === "interrupted") {
            statusLabel = "Journey interrupted — contact school";
        } else if (latest.trip.state === "cancelled") {
            statusLabel = "Trip cancelled";
        } else if (event?.status === "absent") {
            statusLabel = "Marked absent";
        } else if (
            latest.direction === "AM" &&
            event?.status === "picked_up" &&
            latest.trip.state === "completed"
        ) {
            statusLabel = "Arrived at school";
        } else if (latest.direction === "AM" && event?.status === "picked_up") {
            statusLabel = "On the way to school";
        } else if (latest.direction === "AM" && latest.trip.state === "in_progress") {
            statusLabel = "Awaiting pickup";
        } else if (
            latest.direction === "PM" &&
            event?.status === "dropped_off" &&
            latest.trip.state === "completed"
        ) {
            statusLabel = "Dropped off — journey completed";
        } else if (latest.direction === "PM" && event?.status === "dropped_off") {
            statusLabel = "Dropped off";
        } else if (latest.direction === "PM" && latest.trip.state === "in_progress") {
            statusLabel = "On the way home";
        }

        return {
            trip_id: Number(latest.trip.id),
            trip_date: latest.trip.trip_date,
            direction: latest.direction,
            trip_state: latest.trip.state,
            student_event: event?.status ?? null,
            student_event_reason: event?.reason ?? null,
            status_label: statusLabel,
            planned_stop_time: latest.routeStop.planned_time ?? null,
            last_event_at: event?.server_time ?? null,
            started_at: latest.trip.started_at ?? null,
            completed_at: latest.trip.completed_at ?? null,
            service_notices: serviceNotices
        };
    }

    guardianRouter.get(
        "/guardian/me/students",
        ...authenticateGuardian,
        async (req, res) => {
            try {
                const links = await models.StudentGuardian.findAll({
                    attributes: ["relationship", "is_primary"],
                    where: { guardian_id: req.auth.guardian_id },
                    include: [{
                        model: models.Student,
                        as: "student",
                        attributes: [
                            "id",
                            "full_name",
                            "class_name",
                            "age_group",
                            "ride_limit_minutes",
                            "status"
                        ],
                        where: { school_id: req.auth.school_id },
                        include: [{
                            model: models.PickupPoint,
                            as: "pickupPoints",
                            attributes: [
                                "id",
                                "label",
                                "latitude",
                                "longitude",
                                "is_active"
                            ],
                            required: false
                        }]
                    }],
                    order: [["id", "ASC"]]
                });

                return res.status(200).json({
                    success: true,
                    data: await Promise.all(links.map(async link => ({
                        relationship: link.relationship,
                        is_primary: link.is_primary,
                        student: link.student,
                        journey: await findStudentJourney(req, Number(link.student.id))
                    })))
                });
            } catch (error) {
                console.error("Guardian student lookup failed:", error.message);
                return res.status(500).json({
                    success: false,
                    message: "Unable to load your linked students."
                });
            }
        }
    );

    guardianRouter.post(
        "/guardian/me/students/:studentId/pickup-points",
        ...authenticateGuardian,
        async (req, res) => {
            try {
                const student = await findLinkedStudent(req, req.params.studentId);
                if (!student) {
                    return res.status(404).json({
                        success: false,
                        message: "The student is not linked to your guardian account."
                    });
                }

                const { label, latitude, longitude } = req.body;
                if (typeof label !== "string" || !label.trim() ||
                    !validCoordinates(latitude, longitude)) {
                    return res.status(400).json({
                        success: false,
                        message: "Enter a pickup location label and valid latitude and longitude."
                    });
                }

                const point = await models.PickupPoint.create({
                    student_id: student.id,
                    label: label.trim(),
                    latitude,
                    longitude,
                    is_active: true,
                    created_at: new Date()
                });

                return res.status(201).json({
                    success: true,
                    message: "Pickup location submitted successfully.",
                    data: point
                });
            } catch (error) {
                console.error("Guardian pickup location creation failed:", error.message);
                return res.status(500).json({
                    success: false,
                    message: "Unable to save the pickup location."
                });
            }
        }
    );

    guardianRouter.patch(
        "/guardian/me/students/:studentId/pickup-points/:pickupPointId",
        ...authenticateGuardian,
        async (req, res) => {
            try {
                const student = await findLinkedStudent(req, req.params.studentId);
                if (!student) {
                    return res.status(404).json({
                        success: false,
                        message: "The student is not linked to your guardian account."
                    });
                }

                const pointId = Number(req.params.pickupPointId);
                if (!Number.isInteger(pointId) || pointId <= 0) {
                    return res.status(404).json({
                        success: false,
                        message: "Pickup location not found."
                    });
                }

                const point = await models.PickupPoint.findOne({
                    where: { id: pointId, student_id: student.id }
                });
                if (!point) {
                    return res.status(404).json({
                        success: false,
                        message: "Pickup location not found."
                    });
                }

                const updates = {};
                const { label, latitude, longitude } = req.body;
                if (label !== undefined) {
                    if (typeof label !== "string" || !label.trim()) {
                        return res.status(400).json({
                            success: false,
                            message: "Pickup location label is required."
                        });
                    }
                    updates.label = label.trim();
                }

                if (latitude !== undefined || longitude !== undefined) {
                    const nextLatitude = latitude === undefined ? Number(point.latitude) : latitude;
                    const nextLongitude = longitude === undefined ? Number(point.longitude) : longitude;
                    if (!validCoordinates(nextLatitude, nextLongitude)) {
                        return res.status(400).json({
                            success: false,
                            message: "Enter valid latitude and longitude values."
                        });
                    }
                    updates.latitude = nextLatitude;
                    updates.longitude = nextLongitude;
                }

                if (Object.keys(updates).length === 0) {
                    return res.status(400).json({
                        success: false,
                        message: "Provide a location label or coordinates to update."
                    });
                }

                await point.update(updates);
                return res.status(200).json({
                    success: true,
                    message: "Pickup location updated successfully.",
                    data: point
                });
            } catch (error) {
                console.error("Guardian pickup location update failed:", error.message);
                return res.status(500).json({
                    success: false,
                    message: "Unable to update the pickup location."
                });
            }
        }
    );

    return guardianRouter;
}
