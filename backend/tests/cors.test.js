import { test } from "node:test";
import assert from "node:assert/strict";
import request from "supertest";
import { createApp } from "../src/app.js";
import { getAllowedOrigins } from "../src/config/cors.js";

test("development CORS defaults are limited to local Vite origins", () => {
    const origins = getAllowedOrigins({ NODE_ENV: "development" });

    assert.deepEqual(
        [...origins],
        ["http://localhost:5173", "http://127.0.0.1:5173"]
    );
});

test("production requires explicit frontend origins", () => {
    assert.throws(
        () => getAllowedOrigins({ NODE_ENV: "production" }),
        /CORS_ORIGINS must contain/
    );
});

test("production CORS accepts only HTTPS origin entries", () => {
    const origins = getAllowedOrigins({
        NODE_ENV: "production",
        CORS_ORIGINS: "https://school-transport.example;https://admin.example"
            .replaceAll(";", ",")
    });

    assert.equal(origins.has("https://school-transport.example"), true);
    assert.equal(origins.has("https://admin.example"), true);
    assert.equal(origins.has("http://school-transport.example"), false);
});

test("production rejects insecure or path-qualified origins", () => {
    assert.throws(
        () => getAllowedOrigins({
            NODE_ENV: "production",
            CORS_ORIGINS: "http://school-transport.example"
        }),
        /must use HTTPS/
    );

    assert.throws(
        () => getAllowedOrigins({
            NODE_ENV: "production",
            CORS_ORIGINS: "https://school-transport.example/app"
        }),
        /origins only/
    );
});

test("API CORS middleware reflects only configured origins", async () => {
    const previousEnvironment = process.env.NODE_ENV;
    const previousOrigins = process.env.CORS_ORIGINS;

    try {
        process.env.NODE_ENV = "production";
        process.env.CORS_ORIGINS = "https://school-transport.example";

        const app = createApp(null);

        const allowed = await request(app)
            .get("/api/v1/health")
            .set("Origin", "https://school-transport.example");

        const denied = await request(app)
            .get("/api/v1/health")
            .set("Origin", "https://untrusted.example");

        assert.equal(allowed.status, 200);
        assert.equal(
            allowed.headers["access-control-allow-origin"],
            "https://school-transport.example"
        );
        assert.equal(denied.status, 200);
        assert.equal(denied.headers["access-control-allow-origin"], undefined);
    } finally {
        if (previousEnvironment === undefined) {
            delete process.env.NODE_ENV;
        } else {
            process.env.NODE_ENV = previousEnvironment;
        }

        if (previousOrigins === undefined) {
            delete process.env.CORS_ORIGINS;
        } else {
            process.env.CORS_ORIGINS = previousOrigins;
        }
    }
});
