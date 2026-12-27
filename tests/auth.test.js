import { test } from "node:test";
import assert from "node:assert/strict";
import request from "supertest";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { createApp } from "../src/app.js";
import { clearLoginAttempts } from "../src/auth/loginAttempts.js";

process.env.JWT_SECRET = "test-only-secret-with-at-least-32-characters-long";

const passwordHash = await bcrypt.hash("CorrectPassword123!", 10);

function createTestApp(roleName = "Transport Administrator") {
    const user = {
        id: 7,
        school_id: 3,
        full_name: "Test Administrator",
        email: "admin@test.local",
        password_hash: passwordHash,
        status: "active",
        role: {
            id: 2,
            name: roleName
        }
    };

    const models = {
        User: {
            findOne: async ({ where }) => {
                return where.email === user.email ? user : null;
            }
        },
        Role: {},
        Guardian: {
            findOne: async ({ where }) => {
                return roleName === "Parent/Guardian" && where.user_id === user.id
                    ? { id: 21, school_id: user.school_id }
                    : null;
            }
        }
    };

    models.User.findByPk = async (id) => {
        return id === user.id ? user : null;
    };

    const app = createApp(models);
    app.locals.testUser = user;
    return app;
}

test("POST /api/v1/auth/login returns a JWT for valid credentials", async () => {
    clearLoginAttempts();

    const app = createTestApp();

    const response = await request(app)
        .post("/api/v1/auth/login")
        .send({
            email: "ADMIN@test.local",
            password: "CorrectPassword123!"
        });

    assert.equal(response.status, 200);
    assert.equal(response.body.success, true);
    assert.equal(response.body.expiresIn, "15m");
    assert.ok(response.body.token);
    assert.equal(response.body.user.id, 7);
    assert.equal(response.body.user.role, "Transport Administrator");
    assert.equal(response.body.user.school_id, 3);
    assert.equal("password_hash" in response.body.user, false);

    const decoded = jwt.verify(
        response.body.token,
        process.env.JWT_SECRET
    );

    assert.equal(decoded.id, 7);
    assert.equal(decoded.role, "Transport Administrator");
    assert.equal(decoded.school_id, 3);
    assert.ok(decoded.exp - decoded.iat <= 900);
});

test("POST /api/v1/auth/login rejects incorrect passwords and blocks after five failures", async () => {
    clearLoginAttempts();

    const app = createTestApp();

    for (let attempt = 1; attempt <= 5; attempt += 1) {
        const response = await request(app)
            .post("/api/v1/auth/login")
            .send({
                email: "admin@test.local",
                password: "WrongPassword"
            });

        assert.equal(response.status, 401);
        assert.equal(response.body.message, "Invalid email or password.");
    }

    const blockedResponse = await request(app)
        .post("/api/v1/auth/login")
        .send({
            email: "admin@test.local",
            password: "CorrectPassword123!"
        });

    assert.equal(blockedResponse.status, 429);
});

test("POST /api/v1/auth/login allows a linked Parent/Guardian account", async () => {
    clearLoginAttempts();

    const app = createTestApp("Parent/Guardian");

    const response = await request(app)
        .post("/api/v1/auth/login")
        .send({
            email: "admin@test.local",
            password: "CorrectPassword123!"
        });

    assert.equal(response.status, 200);
    assert.equal(response.body.success, true);
    assert.equal(response.body.user.role, "Parent/Guardian");
    assert.equal("password_hash" in response.body.user, false);
});

test("GET /api/v1/auth/me requires a valid token", async () => {
    clearLoginAttempts();

    const app = createTestApp();

    const unauthorizedResponse = await request(app)
        .get("/api/v1/auth/me");

    assert.equal(unauthorizedResponse.status, 401);

    const token = jwt.sign(
        {
            id: 7,
            role: "Transport Administrator",
            school_id: 3
        },
        process.env.JWT_SECRET,
        { expiresIn: "15m" }
    );

    const authorizedResponse = await request(app)
        .get("/api/v1/auth/me")
        .set("Authorization", `Bearer ${token}`);

    assert.equal(authorizedResponse.status, 200);
    assert.deepEqual(authorizedResponse.body.user, {
        id: 7,
        role: "Transport Administrator",
        school_id: 3
    });
});


test("GET /api/v1/auth/me rejects accounts that have been deactivated", async () => {
    clearLoginAttempts();

    const app = createTestApp();
    app.locals.testUser.status = "inactive";

    const token = jwt.sign(
        {
            id: 7,
            role: "Transport Administrator",
            school_id: 3
        },
        process.env.JWT_SECRET,
        { expiresIn: "15m" }
    );

    const response = await request(app)
        .get("/api/v1/auth/me")
        .set("Authorization", `Bearer ${token}`);

    assert.equal(response.status, 401);
    assert.equal(response.body.success, false);
});




test("API CORS allows the configured frontend origin and rejects unlisted origins", async () => {
    const previousOrigins = process.env.CORS_ORIGIN;
    process.env.CORS_ORIGIN = "https://school.example";

    try {
        const app = createTestApp();

        const allowed = await request(app)
            .get("/api/v1/health")
            .set("Origin", "https://school.example");

        assert.equal(allowed.status, 200);
        assert.equal(
            allowed.headers["access-control-allow-origin"],
            "https://school.example"
        );

        const denied = await request(app)
            .get("/api/v1/health")
            .set("Origin", "https://untrusted.example");

        assert.equal(denied.status, 403);
        assert.match(denied.body.message, /origin is not allowed/i);
    } finally {
        if (previousOrigins === undefined) delete process.env.CORS_ORIGIN;
        else process.env.CORS_ORIGIN = previousOrigins;
    }
});
