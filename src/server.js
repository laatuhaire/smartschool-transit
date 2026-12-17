
import "dotenv/config";
import app from "./app.js";
import sequelize from "./config/database.js";
import connectMongoDB from "./config/mongo.js";
import { initializeModels } from "./db/models/index.js";

const models = initializeModels(sequelize);

export { models };

const PORT = process.env.PORT || 5000;

const startServer = async () => {
    try {
        // Connect to PostgreSQL
        await sequelize.authenticate();
        console.log("PostgreSQL connected successfully");

        // Connect to MongoDB
        await connectMongoDB();

        console.log("Sequelize models initialized successfully");

        // Start Express server
        app.listen(PORT, () => {
            console.log(`SmartSchool Transit API running on port ${PORT}`);
        });

    } catch (error) {
        console.error("Server startup failed:", error.message);
        process.exit(1);
    }
};

startServer();
