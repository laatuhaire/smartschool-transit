import express from "express";
import authenticateToken from "../middleware/authenticateToken.js";
import { authorizeRoles } from "../middleware/authorizeRoles.js";

const router = express.Router();

export default function createGuardianRouter(models) {
    const guardianRouter = express.Router();

    guardianRouter.get(
        "/guardian/me/students",
        (req, res, next) => {
            req.models = models;
            next();
        },
        authenticateToken,
        authorizeRoles("Parent/Guardian"),
        async (req, res) => {
            try {
                const links = await models.StudentGuardian.findAll({
                    where: { guardian_id: req.auth.guardian_id },
                    include: [{
                        model: models.Student,
                        as: "student",
                        where: { school_id: req.auth.school_id },
                        include: [{
                            model: models.PickupPoint,
                            as: "pickupPoints",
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

    return guardianRouter;
}
