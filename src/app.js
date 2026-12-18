import express from "express";
import cors from "cors";
import helmet from "helmet";
import { rateLimit } from "express-rate-limit";
import createAuthRouter from "./routes/auth.routes.js";
import createStudentRouter from "./routes/student.routes.js";
import createManagementRouter from "./routes/management.routes.js";
import createPlanningRouter from "./routes/planning.routes.js";
import createTripRouter from "./routes/trips.routes.js";

export function createApp(models = null) {
    const app = express();

    app.use(helmet());
    app.use(cors());

    app.use(express.json());
    app.use(express.urlencoded({ extended: true }));

    const limiter = rateLimit({
        windowMs: 15 * 60 * 1000,
        limit: 100,
        standardHeaders: "draft-8",
        legacyHeaders: false
    });

    app.use(limiter);

    app.get("/api/v1/health", (req, res) => {
        res.status(200).json({
            success: true,
            message: "SmartSchool Transit API is running",
            status: "healthy"
        });
    });

    if (models) {
        app.use("/api/v1/auth", createAuthRouter(models));
        app.use("/api/v1", createStudentRouter(models));
        app.use("/api/v1", createManagementRouter(models));
        app.use("/api/v1", createPlanningRouter(models));
        app.use("/api/v1", createTripRouter(models));
    }

    return app;
}

const app = createApp();

export default app;
