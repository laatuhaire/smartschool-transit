import mongoose from "mongoose";

export function getMongoUri(env = process.env) {
    const environment = env.NODE_ENV;

    if (environment === "production") {
        if (!env.MONGODB_ATLAS_URI) {
            throw new Error(
                "MONGODB_ATLAS_URI must be configured in production."
            );
        }

        return env.MONGODB_ATLAS_URI;
    }

    if (environment === "development" || environment === "test") {
        if (!env.MONGODB_URI) {
            throw new Error(
                `MONGODB_URI must be configured in ${environment}.`
            );
        }

        return env.MONGODB_URI;
    }

    throw new Error(
        "NODE_ENV must be set to development, test, or production."
    );
}

const connectMongoDB = async () => {
    const mongoUri = getMongoUri();

    await mongoose.connect(mongoUri);

    console.log("MongoDB connected successfully");
};

export default connectMongoDB;
