import { test } from "node:test";
import assert from "node:assert/strict";
import request from "supertest";
import jwt from "jsonwebtoken";
import { createApp } from "../src/app.js";

process.env.JWT_SECRET = "smartschool-transit-guardian-test-secret-32";

function createToken(role = "Parent/Guardian") {
    return jwt.sign(
        { id: 7, role, school_id: 3 },
        process.env.JWT_SECRET,
        { expiresIn: "15m" }
    );
}

function createGuardianApp(options = {}) {
    let studentQuery = null;

    const linkedStudents = options.linkedStudents ?? [{
        relationship: "Mother",
        is_primary: true,
        student: {
            id: 44,
            school_id: 3,
            full_name: "DEMO Student",
            class_name: "P4",
            age_group: "primary",
            ride_limit_minutes: 30,
            status: "active",
            pickupPoints: [{
                id: 8,
                label: "DEMO Home Pickup",
                latitude: 0.3476,
                longitude: 32.5825,
                is_active: true
            }]
        }
    }];

    const models = {
        Role: {},
        User: {
            findByPk: async id => Number(id) === 7
                ? {
                    id: 7,
                    school_id: 3,
                    status: "active",
                    role: {
                        id: options.role === "Driver" ? 3 : 4,
                        name: options.role || "Parent/Guardian"
                    }
                }
                : null
        },
        Guardian: {
            findOne: async ({ where }) => {
                if (options.missingGuardian) return null;
                return where.user_id === 7 && where.school_id === 3
                    ? { id: 21, school_id: 3 }
                    : null;
            }
        },
        StudentGuardian: {
            findAll: async query => {
                studentQuery = query;
                if (options.lookupError) throw new Error("private database detail");
                return linkedStudents;
            }
        },
        Student: {},
        PickupPoint: {}
    };

    return {
        app: createApp(models),
        getStudentQuery: () => studentQuery
    };
}

test("guardian endpoint returns only linked student and pickup information", async () => {
    const { app, getStudentQuery } = createGuardianApp();

    const response = await request(app)
        .get("/api/v1/guardian/me/students")
        .set("Authorization", `Bearer ${createToken()}`);

    assert.equal(response.status, 200);
    assert.equal(response.body.success, true);
    assert.equal(response.body.data.length, 1);
    assert.equal(response.body.data[0].student.full_name, "DEMO Student");
    assert.equal(response.body.data[0].student.pickupPoints[0].label, "DEMO Home Pickup");

    const query = getStudentQuery();
    assert.equal(query.where.guardian_id, 21);
    assert.deepEqual(query.attributes, ["relationship", "is_primary"]);
    assert.equal(query.include[0].where.school_id, 3);
    assert.deepEqual(query.include[0].attributes, [
        "id",
        "full_name",
        "class_name",
        "age_group",
        "ride_limit_minutes",
        "status"
    ]);
    assert.deepEqual(query.include[0].include[0].attributes, [
        "id",
        "label",
        "latitude",
        "longitude",
        "is_active"
    ]);
});

test("guardian endpoint rejects unauthenticated requests", async () => {
    const { app } = createGuardianApp();

    const response = await request(app)
        .get("/api/v1/guardian/me/students");

    assert.equal(response.status, 401);
});

test("guardian endpoint rejects non-guardian roles", async () => {
    const { app } = createGuardianApp({ role: "Driver" });

    const response = await request(app)
        .get("/api/v1/guardian/me/students")
        .set("Authorization", `Bearer ${createToken("Driver")}`);

    assert.equal(response.status, 403);
});

test("guardian endpoint rejects a parent account without a guardian profile", async () => {
    const { app } = createGuardianApp({ missingGuardian: true });

    const response = await request(app)
        .get("/api/v1/guardian/me/students")
        .set("Authorization", `Bearer ${createToken()}`);

    assert.equal(response.status, 401);
});

test("guardian endpoint returns an empty list when no students are linked", async () => {
    const { app } = createGuardianApp({ linkedStudents: [] });

    const response = await request(app)
        .get("/api/v1/guardian/me/students")
        .set("Authorization", `Bearer ${createToken()}`);

    assert.equal(response.status, 200);
    assert.deepEqual(response.body.data, []);
});

test("guardian endpoint does not expose internal lookup errors", async () => {
    const { app } = createGuardianApp({ lookupError: true });

    const response = await request(app)
        .get("/api/v1/guardian/me/students")
        .set("Authorization", `Bearer ${createToken()}`);

    assert.equal(response.status, 500);
    assert.equal(response.body.message, "Unable to load your linked students.");
    assert.equal(JSON.stringify(response.body).includes("private database detail"), false);
});
