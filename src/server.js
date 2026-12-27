import "dotenv/config";
import { createApp } from "./app.js";
import sequelize from "./config/database.js";
import connectMongoDB from "./config/mongo.js";
import { initializeModels } from "./db/models/index.js";

const models = initializeModels(sequelize);

export { models };

const PORT = process.env.PORT || 5000;

const startServer = async () => {
    try {
        if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
            throw new Error(
                "JWT_SECRET must be configured with at least 32 characters."
            );
        }

        if (process.env.NODE_ENV === "production") {
            const origins = (process.env.CORS_ORIGIN || "")
                .split(",")
                .map(origin => origin.trim())
                .filter(Boolean);

            if (!origins.length) {
                throw new Error("CORS_ORIGIN must contain the deployed frontend origin in production.");
            }

            for (const origin of origins) {
                const parsedOrigin = new URL(origin);
                if (parsedOrigin.protocol !== "https:" || parsedOrigin.origin !== origin) {
                    throw new Error("Production CORS_ORIGIN values must be HTTPS origins without paths.");
                }
            }
        }

        await sequelize.authenticate();
        console.log("PostgreSQL connected successfully");

        await connectMongoDB();
        console.log("MongoDB connected successfully");

        console.log("Sequelize models initialized successfully");

        const app = createApp(models);

        app.listen(PORT, () => {
            console.log(`SmartSchool Transit API running on port ${PORT}`);
        });
    } catch (error) {
        console.error("Server startup failed:", error.message);
        process.exit(1);
    }
};

startServer();
