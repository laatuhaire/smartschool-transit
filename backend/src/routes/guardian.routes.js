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
                    data: links.map(link => ({
                        relationship: link.relationship,
                        is_primary: link.is_primary,
                        student: link.student
                    }))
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
