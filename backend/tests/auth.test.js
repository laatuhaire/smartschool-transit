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


test("POST /api/v1/auth/register lets a parent register using child details without a guardian database ID", async () => {
    const student = {
        id: 12, school_id: 3, full_name: "Daniel Mugisha",
        class_name: "Primary 5", status: "active"
    };
    const guardian = {
        id: 21, school_id: 3, full_name: "Hadassah Micah",
        phone: "0772235786", user_id: null,
        update: async function (values) { Object.assign(this, values); }
    };
    const existingLink = { id: 9, student_id: 12, guardian_id: 21 };
    let createdUser = null;
    const models = {
        User: {
            sequelize: {
                transaction: async () => ({
                    finished: false,
                    commit: async function () { this.finished = "commit"; },
                    rollback: async function () { this.finished = "rollback"; }
                })
            },
            findOne: async () => null,
            create: async values => {
                createdUser = { id: 55, ...values };
                return createdUser;
            }
        },
        School: { findByPk: async () => ({ id: 3, name: "Test School" }) },
        Role: { findOne: async () => ({ id: 4, name: "Parent/Guardian" }) },
        Student: { findAll: async () => [student] },
        Guardian: { findAll: async () => [guardian] },
        StudentGuardian: { findOne: async () => existingLink, create: async () => { throw new Error("Duplicate link should not be created"); } }
    };

    const app = createApp(models);
    const response = await request(app)
        .post("/api/v1/auth/register")
        .send({
            full_name: "Hadassah Micah",
            email: "hadassah.micah@gmail.com",
            password: "SafePassword123!",
            role: "Parent/Guardian",
            school_id: 3,
            child_full_name: "Daniel Mugisha",
            child_class_name: "Primary 5",
            guardian_phone: "0772235786",
            relationship: "Parent"
        });

    assert.equal(response.status, 202);
    assert.equal(response.body.success, true);
    assert.equal(response.body.guardian_id, undefined);
    assert.equal(response.body.user.role, "Parent/Guardian");
    assert.equal(response.body.account_status, "pending");
    assert.equal(guardian.user_id, 55);
    assert.equal(createdUser.status, "pending");
});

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
    assert.equal(response.body.expiresIn, "60m");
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
    assert.ok(decoded.exp - decoded.iat <= 3600);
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
        { expiresIn: "60m" }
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
        { expiresIn: "60m" }
    );

    const response = await request(app)
        .get("/api/v1/auth/me")
        .set("Authorization", `Bearer ${token}`);

    assert.equal(response.status, 401);
    assert.equal(response.body.success, false);
});


