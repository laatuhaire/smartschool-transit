import express from "express";
import cors from "cors";
import helmet from "helmet";
import { rateLimit } from "express-rate-limit";
import createAuthRouter from "./routes/auth.routes.js";
import createGuardianRouter from "./routes/guardian.routes.js";
import createSetupRouter from "./routes/setup.routes.js";
import createStudentRouter from "./routes/student.routes.js";
import createManagementRouter from "./routes/management.routes.js";
import createPlanningRouter from "./routes/planning.routes.js";
import createTripRouter from "./routes/trips.routes.js";
import createGpsRouter from "./routes/gps.routes.js";
import createReportsRouter from "./routes/reports.routes.js";
import createGraphqlRouter from "./routes/graphql.routes.js";
import AuditEntry from "./models/auditEntry.js";
import LocationPoint from "./models/locationPoint.js";

export function createApp(models = null, options = {}) {
    const app = express();

    app.use(helmet());
    const allowedOrigins = (process.env.CORS_ORIGIN || "")
        .split(",")
        .map(origin => origin.trim())
        .filter(Boolean);

    app.use((req, res, next) => {
        const origin = req.get("Origin");

        if (origin && allowedOrigins.length && !allowedOrigins.includes(origin)) {
            return res.status(403).json({
                message: "This origin is not allowed to access the API."
            });
        }

        return cors({ origin: origin || false })(req, res, next);
    });
    app.use(express.json());
    app.use(express.urlencoded({ extended: true }));

    const limiter = rateLimit({
        windowMs: 15 * 60 * 1000,
        limit: 100,
        standardHeaders: "draft-8",
        legacyHeaders: false,
        skip: req => /^\/api\/v1\/trips\/\d+\/location$/.test(req.path)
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
        app.use("/api/v1/setup", createSetupRouter(models));
        app.use("/api/v1/auth", createAuthRouter(models));
        // Mount GraphQL before broader /api/v1 routers so their middleware
        // cannot intercept or reject the /graphql endpoint.
        app.use("/api/v1/graphql", createGraphqlRouter(models));
        app.use("/api/v1", createGuardianRouter(models));
        app.use("/api/v1", createStudentRouter(models));
        app.use("/api/v1", createManagementRouter(models));
        app.use("/api/v1", createPlanningRouter(models));
        app.use("/api/v1", createTripRouter(models, options.auditEntryModel ?? AuditEntry));
        app.use("/api/v1", createGpsRouter(models, options.locationPointModel ?? LocationPoint));
        app.use("/api/v1", createReportsRouter(models, options.auditEntryModel ?? AuditEntry));
    }

    return app;
}

const app = createApp();
export default app;