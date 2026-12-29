import dotenv from "dotenv";
dotenv.config({ path: "../.env" });
import { createApp } from "./app.js";
import sequelize from "./config/database.js";
import connectMongoDB from "./config/mongo.js";
import { initializeModels } from "./db/models/index.js";
import { getAllowedOrigins } from "./config/cors.js";

const models = initializeModels(sequelize);

export { models };

const PORT = process.env.PORT || 5000;

const startServer = async () => {
    try {
        getAllowedOrigins();

        if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
            throw new Error(
                "JWT_SECRET must be configured with at least 32 characters."
            );
        }

        await sequelize.authenticate();
        console.log("PostgreSQL connected successfully");

        await connectMongoDB();
        console.log("MongoDB connected successfully");

        console.log("Sequelize models initialized successfully");

        const app = createApp(models);

        app.listen(PORT, "0.0.0.0", () => {
            console.log(`SmartSchool Transit API running on port ${PORT}`);
        });
    } catch (error) {
        console.error("Server startup failed:", error.message);
        process.exit(1);
    }
};

startServer();
