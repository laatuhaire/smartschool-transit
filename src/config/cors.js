export function getAllowedOrigins(env = process.env) {
    const configured = env.CORS_ORIGINS || env.FRONTEND_ORIGIN;

    if (!configured) {
        if (env.NODE_ENV === "production") {
            throw new Error(
                "CORS_ORIGINS must contain the production frontend origin(s)."
            );
        }

        return new Set([
            "http://localhost:5173",
            "http://127.0.0.1:5173"
        ]);
    }

    const origins = configured
        .split(",")
        .map(origin => origin.trim())
        .filter(Boolean);

    if (!origins.length) {
        throw new Error("CORS_ORIGINS must contain at least one valid origin.");
    }

    for (const origin of origins) {
        let parsed;

        try {
            parsed = new URL(origin);
        } catch {
            throw new Error("CORS_ORIGINS contains an invalid URL origin.");
        }

        if (parsed.origin !== origin) {
            throw new Error(
                "CORS_ORIGINS entries must be origins only, without paths or trailing slashes."
            );
        }

        if (
            env.NODE_ENV === "production" &&
            parsed.protocol !== "https:"
        ) {
            throw new Error(
                "Production CORS origins must use HTTPS."
            );
        }
    }

    return new Set(origins);
}
