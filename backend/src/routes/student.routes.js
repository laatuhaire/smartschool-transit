import express from "express";
import authenticateToken from "../middleware/authenticateToken.js";
import { authorizeRoles } from "../middleware/authorizeRoles.js";
import enforceSchoolScope from "../middleware/enforceSchoolScope.js";

const MANAGEMENT_ROLES = [
    "System Administrator",
    "Transport Administrator"
];

export default function createStudentRouter(models) {
    const router = express.Router();

    router.use((req, res, next) => {
        req.models = models;
        next();
    });

    router.use(
        "/students",
        authenticateToken,
        authorizeRoles(...MANAGEMENT_ROLES),
        enforceSchoolScope
    );

    function getSchoolId(req, suppliedSchoolId) {
        if (req.isGlobalAdmin) {
            return suppliedSchoolId || null;
        }

        return req.schoolId;
    }

    function validId(value) {
        return Number.isInteger(Number(value)) && Number(value) > 0;
    }

    function sendError(res, error) {
        console.error("Student management error:", error.message);

        return res.status(500).json({
            success: false,
            message: "An error occurred while processing the request."
        });
    }

    async function findStudent(req, studentId) {
        if (!validId(studentId)) {
            return null;
        }

        const student = await models.Student.findByPk(studentId);

        if (!student) {
            return null;
        }

        if (
            !req.isGlobalAdmin &&
            String(student.school_id) !== String(req.schoolId)
        ) {
            return null;
        }

        return student;
    }

    async function findPickupPoint(req, studentId, pickupPointId) {
        const point = await models.PickupPoint.findByPk(pickupPointId);

        if (!point || String(point.student_id) !== String(studentId)) {
            return null;
        }

        return point;
    }

    // GET /students
    router.get("/students", async (req, res) => {
        try {
            const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
            const limit = Math.min(
                100,
                Math.max(1, Number.parseInt(req.query.limit, 10) || 20)
            );

            const where = {};

            if (!req.isGlobalAdmin) {
                where.school_id = req.schoolId;
            } else if (req.query.school_id) {
                where.school_id = req.query.school_id;
            }

            if (req.query.status) {
                where.status = req.query.status;
            }

            if (req.query.class_name) {
                where.class_name = req.query.class_name;
            }

            const result = await models.Student.findAndCountAll({
                where,
                limit,
                offset: (page - 1) * limit,
                order: [["id", "ASC"]]
            });

            return res.status(200).json({
                success: true,
                data: result.rows,
                pagination: {
                    total: result.count,
                    page,
                    limit,
                    totalPages: Math.ceil(result.count / limit)
                }
            });
        } catch (error) {
            return sendError(res, error);
        }
    });

    // POST /students
    router.post("/students", async (req, res) => {
        try {
            const {
                school_id,
                full_name,
                class_name,
                age_group,
                ride_limit_minutes,
                status
            } = req.body;

            const schoolId = getSchoolId(req, school_id);

            if (
                !schoolId ||
                typeof full_name !== "string" ||
                !full_name.trim() ||
                typeof class_name !== "string" ||
                !class_name.trim() ||
                typeof age_group !== "string" ||
                !age_group.trim() ||
                !Number.isInteger(ride_limit_minutes) ||
                ride_limit_minutes <= 0 ||
                !["active", "inactive"].includes(status)
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Valid school, student name, class, age group, ride limit and status are required."
                });
            }

            const student = await models.Student.create({
                school_id: schoolId,
                full_name: full_name.trim(),
                class_name: class_name.trim(),
                age_group: age_group.trim(),
                ride_limit_minutes,
                status,
                created_at: new Date(),
                updated_at: new Date()
            });

            return res.status(201).json({
                success: true,
                message: "Student created successfully.",
                data: student
            });
        } catch (error) {
            return sendError(res, error);
        }
    });

    // GET /students/:studentId
    router.get("/students/:studentId", async (req, res) => {
        try {
            const student = await findStudent(req, req.params.studentId);

            if (!student) {
                return res.status(404).json({
                    success: false,
                    message: "Student not found."
                });
            }

            return res.status(200).json({
                success: true,
                data: student
            });
        } catch (error) {
            return sendError(res, error);
        }
    });

    // PATCH /students/:studentId
    router.patch("/students/:studentId", async (req, res) => {
        try {
            const student = await findStudent(req, req.params.studentId);

            if (!student) {
                return res.status(404).json({
                    success: false,
                    message: "Student not found."
                });
            }

            const allowedFields = [
                "full_name",
                "class_name",
                "age_group",
                "ride_limit_minutes",
                "status"
            ];

            const updates = {};

            for (const field of allowedFields) {
                if (req.body[field] !== undefined) {
                    updates[field] = req.body[field];
                }
            }

            if (
                ("full_name" in updates &&
                    (typeof updates.full_name !== "string" || !updates.full_name.trim())) ||
                ("class_name" in updates &&
                    (typeof updates.class_name !== "string" || !updates.class_name.trim())) ||
                ("age_group" in updates &&
                    (typeof updates.age_group !== "string" || !updates.age_group.trim())) ||
                ("ride_limit_minutes" in updates &&
                    (!Number.isInteger(updates.ride_limit_minutes) || updates.ride_limit_minutes <= 0)) ||
                ("status" in updates &&
                    !["active", "inactive"].includes(updates.status))
            ) {
                return res.status(400).json({
                    success: false,
                    message: "One or more student fields contain invalid values."
                });
            }

            if (Object.keys(updates).length === 0) {
                return res.status(400).json({
                    success: false,
                    message: "At least one valid field must be provided."
                });
            }

            updates.updated_at = new Date();

            await student.update(updates);

            return res.status(200).json({
                success: true,
                message: "Student updated successfully.",
                data: student
            });
        } catch (error) {
            return sendError(res, error);
        }
    });

    // GET /students/:studentId/guardians
    router.get("/students/:studentId/guardians", async (req, res) => {
        try {
            const student = await findStudent(req, req.params.studentId);

            if (!student) {
                return res.status(404).json({
                    success: false,
                    message: "Student not found."
                });
            }

            const links = await models.StudentGuardian.findAll({
                where: { student_id: student.id },
                include: [{
                    model: models.Guardian,
                    as: "guardian"
                }]
            });

            return res.status(200).json({
                success: true,
                data: links
            });
        } catch (error) {
            return sendError(res, error);
        }
    });

    // POST /students/:studentId/guardians
    router.post("/students/:studentId/guardians", async (req, res) => {
        try {
            const student = await findStudent(req, req.params.studentId);

            if (!student) {
                return res.status(404).json({
                    success: false,
                    message: "Student not found."
                });
            }

            const {
                guardian_id,
                full_name,
                phone,
                relationship,
                is_primary
            } = req.body;

            if (
                typeof relationship !== "string" ||
                !relationship.trim()
            ) {
                return res.status(400).json({
                    success: false,
                    message: "A guardian relationship is required."
                });
            }

            let guardian;

            if (guardian_id !== undefined) {
                if (!validId(guardian_id)) {
                    return res.status(400).json({
                        success: false,
                        message: "Invalid guardian ID."
                    });
                }

                guardian = await models.Guardian.findByPk(guardian_id);

                if (
                    !guardian ||
                    String(guardian.school_id) !== String(student.school_id)
                ) {
                    return res.status(404).json({
                        success: false,
                        message: "Guardian not found in this school."
                    });
                }
            } else {
                if (
                    typeof full_name !== "string" ||
                    !full_name.trim() ||
                    typeof phone !== "string" ||
                    !phone.trim()
                ) {
                    return res.status(400).json({
                        success: false,
                        message: "Guardian name and phone number are required."
                    });
                }

                const schoolGuardians = await models.Guardian.findAll({
                    where: {
                        school_id: student.school_id,
                        phone: phone.trim()
                    }
                });
                const matchingGuardians = schoolGuardians.filter(record =>
                    String(record.full_name || "").trim().toLocaleLowerCase() ===
                    full_name.trim().toLocaleLowerCase()
                );

                if (matchingGuardians.length > 1) {
                    return res.status(409).json({
                        success: false,
                        message: "More than one guardian record matches this name and phone number. Review the existing records before adding another."
                    });
                }

                guardian = matchingGuardians[0] || await models.Guardian.create({
                    school_id: student.school_id,
                    full_name: full_name.trim(),
                    phone: phone.trim(),
                    created_at: new Date(),
                    updated_at: new Date()
                });
            }

            const existingLink = await models.StudentGuardian.findOne({
                where: {
                    student_id: student.id,
                    guardian_id: guardian.id
                }
            });

            if (existingLink) {
                return res.status(200).json({
                    success: true,
                    message: `${guardian.full_name} is already linked to ${student.full_name}. The existing guardian record was kept; no duplicate was created.`,
                    data: {
                        guardian,
                        relationship: existingLink.relationship,
                        is_primary: existingLink.is_primary
                    }
                });
            }

            const link = await models.StudentGuardian.create({
                student_id: student.id,
                guardian_id: guardian.id,
                relationship: relationship.trim(),
                is_primary: is_primary === true
            });

            return res.status(201).json({
                success: true,
                message: `${guardian.full_name} was linked to ${student.full_name} successfully. The guardian record is now visible in this student's details.`,
                data: {
                    guardian,
                    relationship: link.relationship,
                    is_primary: link.is_primary
                }
            });
        } catch (error) {
            return sendError(res, error);
        }
    });

    // DELETE /students/:studentId/guardians/:guardianId
    router.delete(
        "/students/:studentId/guardians/:guardianId",
        async (req, res) => {
            try {
                const student = await findStudent(req, req.params.studentId);

                if (!student) {
                    return res.status(404).json({
                        success: false,
                        message: "Student not found."
                    });
                }

                const link = await models.StudentGuardian.findOne({
                    where: {
                        student_id: student.id,
                        guardian_id: req.params.guardianId
                    }
                });

                if (!link) {
                    return res.status(404).json({
                        success: false,
                        message: "Guardian link not found."
                    });
                }

                await link.destroy();

                return res.status(200).json({
                    success: true,
                    message: "Guardian unlinked from student successfully."
                });
            } catch (error) {
                return sendError(res, error);
            }
        }
    );

    // GET /students/:studentId/pickup-points
    router.get("/students/:studentId/pickup-points", async (req, res) => {
        try {
            const student = await findStudent(req, req.params.studentId);

            if (!student) {
                return res.status(404).json({
                    success: false,
                    message: "Student not found."
                });
            }

            const points = await models.PickupPoint.findAll({
                where: { student_id: student.id },
                order: [["id", "ASC"]]
            });

            return res.status(200).json({
                success: true,
                data: points
            });
        } catch (error) {
            return sendError(res, error);
        }
    });

    // POST /students/:studentId/pickup-points
    router.post("/students/:studentId/pickup-points", async (req, res) => {
        try {
            const student = await findStudent(req, req.params.studentId);

            if (!student) {
                return res.status(404).json({
                    success: false,
                    message: "Student not found."
                });
            }

            const { label, latitude, longitude, is_active } = req.body;

            if (
                typeof label !== "string" ||
                !label.trim() ||
                typeof latitude !== "number" ||
                !Number.isFinite(latitude) ||
                latitude < -90 ||
                latitude > 90 ||
                typeof longitude !== "number" ||
                !Number.isFinite(longitude) ||
                longitude < -180 ||
                longitude > 180
            ) {
                return res.status(400).json({
                    success: false,
                    message: "A label and valid latitude and longitude are required."
                });
            }

            const point = await models.PickupPoint.create({
                student_id: student.id,
                label: label.trim(),
                latitude,
                longitude,
                is_active: is_active === undefined ? true : is_active === true,
                created_at: new Date()
            });

            return res.status(201).json({
                success: true,
                message: "Pickup point created successfully.",
                data: point
            });
        } catch (error) {
            return sendError(res, error);
        }
    });

    // PATCH /students/:studentId/pickup-points/:pickupPointId
    router.patch(
        "/students/:studentId/pickup-points/:pickupPointId",
        async (req, res) => {
            try {
                const student = await findStudent(req, req.params.studentId);

                if (!student) {
                    return res.status(404).json({
                        success: false,
                        message: "Student not found."
                    });
                }

                const point = await findPickupPoint(
                    req,
                    student.id,
                    req.params.pickupPointId
                );

                if (!point) {
                    return res.status(404).json({
                        success: false,
                        message: "Pickup point not found."
                    });
                }

                const updates = {};
                const { label, latitude, longitude, is_active } = req.body;

                if (label !== undefined) {
                    if (typeof label !== "string" || !label.trim()) {
                        return res.status(400).json({
                            success: false,
                            message: "Pickup point label is invalid."
                        });
                    }
                    updates.label = label.trim();
                }

                if (latitude !== undefined) {
                    if (typeof latitude !== "number" || !Number.isFinite(latitude) || latitude < -90 || latitude > 90) {
                        return res.status(400).json({
                            success: false,
                            message: "Latitude must be between -90 and 90."
                        });
                    }
                    updates.latitude = latitude;
                }

                if (longitude !== undefined) {
                    if (typeof longitude !== "number" || !Number.isFinite(longitude) || longitude < -180 || longitude > 180) {
                        return res.status(400).json({
                            success: false,
                            message: "Longitude must be between -180 and 180."
                        });
                    }
                    updates.longitude = longitude;
                }

                if (is_active !== undefined) {
                    if (typeof is_active !== "boolean") {
                        return res.status(400).json({
                            success: false,
                            message: "is_active must be a boolean."
                        });
                    }
                    updates.is_active = is_active;
                }

                if (Object.keys(updates).length === 0) {
                    return res.status(400).json({
                        success: false,
                        message: "At least one valid field must be provided."
                    });
                }

                await point.update(updates);

                return res.status(200).json({
                    success: true,
                    message: "Pickup point updated successfully.",
                    data: point
                });
            } catch (error) {
                return sendError(res, error);
            }
        }
    );

    return router;
}
