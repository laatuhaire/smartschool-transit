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
    let createdPickup = null;
    let updatedPickup = null;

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
            },
            findOne: async ({ where }) => where.guardian_id === 21 && where.student_id === 44
                ? { guardian_id: 21, student_id: 44 }
                : null
        },
        Student: {
            findOne: async ({ where }) => where.id === 44 && where.school_id === 3
                ? { id: 44, school_id: 3 }
                : null
        },
        RouteStop: {
            findAll: async () => options.journey ? [options.journey.routeStop] : []
        },
        Route: {
            findByPk: async id => options.journey && Number(id) === options.journey.route.id
                ? options.journey.route
                : null
        },
        Plan: {
            findByPk: async id => options.journey && Number(id) === options.journey.plan.id
                ? options.journey.plan
                : null
        },
        Trip: {
            findAll: async () => options.journey ? [options.journey.trip] : []
        },
        StopEvent: {
            findOne: async () => options.journey?.event ?? null
        },
        Incident: {
            findAll: async () => options.journey?.incidents ?? []
        },
        PickupPoint: {
            create: async values => {
                createdPickup = values;
                return { id: 91, ...values };
            },
            findOne: async ({ where }) => where.id === 8 && where.student_id === 44
                ? {
                    id: 8,
                    student_id: 44,
                    label: "Old pickup",
                    latitude: 0.3,
                    longitude: 32.5,
                    update: async values => {
                        updatedPickup = values;
                        return values;
                    }
                }
                : null
        }
    };

    return {
        app: createApp(models),
        getStudentQuery: () => studentQuery,
        getCreatedPickup: () => createdPickup,
        getUpdatedPickup: () => updatedPickup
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
        "id", "full_name", "class_name", "age_group", "ride_limit_minutes", "status"
    ]);
    assert.deepEqual(query.include[0].include[0].attributes, [
        "id", "label", "latitude", "longitude", "is_active"
    ]);
});

test("guardian sees a completed morning trip as arrived at school", async () => {
    const journey = {
        routeStop: { id: 3, student_id: 44, route_id: 12, planned_time: "06:30:00" },
        route: { id: 12, plan_id: 13 },
        plan: { id: 13, school_id: 3, direction: "AM" },
        trip: {
            id: 15,
            route_id: 12,
            trip_date: "2026-12-29",
            state: "completed",
            started_at: "2026-12-29T05:45:00.000Z",
            completed_at: "2026-12-29T06:55:00.000Z"
        },
        event: {
            id: 18,
            trip_id: 15,
            student_id: 44,
            status: "picked_up",
            server_time: "2026-12-29T06:10:00.000Z"
        }
    };
    const { app } = createGuardianApp({ journey });

    const response = await request(app)
        .get("/api/v1/guardian/me/students")
        .set("Authorization", `Bearer ${createToken()}`);

    assert.equal(response.status, 200);
    assert.equal(response.body.data[0].journey.trip_id, 15);
    assert.equal(response.body.data[0].journey.direction, "AM");
    assert.equal(response.body.data[0].journey.student_event, "picked_up");
    assert.equal(response.body.data[0].journey.status_label, "Arrived at school");
    assert.equal(response.body.data[0].journey.completed_at, journey.trip.completed_at);
});

test("guardian sees a completed evening drop-off as a completed journey", async () => {
    const journey = {
        routeStop: { id: 3, student_id: 44, route_id: 12, planned_time: "16:30:00" },
        route: { id: 12, plan_id: 13 },
        plan: { id: 13, school_id: 3, direction: "PM" },
        trip: {
            id: 16,
            route_id: 12,
            trip_date: "2026-12-29",
            state: "completed",
            started_at: "2026-12-29T15:30:00.000Z",
            completed_at: "2026-12-29T17:00:00.000Z"
        },
        event: {
            id: 19,
            trip_id: 16,
            student_id: 44,
            status: "dropped_off",
            server_time: "2026-12-29T16:55:00.000Z"
        }
    };
    const { app } = createGuardianApp({ journey });

    const response = await request(app)
        .get("/api/v1/guardian/me/students")
        .set("Authorization", `Bearer ${createToken()}`);

    assert.equal(response.status, 200);
    assert.equal(response.body.data[0].journey.student_event, "dropped_off");
    assert.equal(response.body.data[0].journey.trip_state, "completed");
    assert.equal(response.body.data[0].journey.status_label, "Dropped off — journey completed");
    assert.equal(response.body.data[0].journey.completed_at, journey.trip.completed_at);
});

test("guardian sees an active morning trip as on the way rather than arrived", async () => {
    const journey = {
        routeStop: { id: 3, student_id: 44, route_id: 12, planned_time: "06:30:00" },
        route: { id: 12, plan_id: 13 },
        plan: { id: 13, school_id: 3, direction: "AM" },
        trip: {
            id: 15,
            route_id: 12,
            trip_date: "2026-12-29",
            state: "in_progress",
            started_at: "2026-12-29T05:45:00.000Z",
            completed_at: null
        },
        event: {
            id: 18,
            trip_id: 15,
            student_id: 44,
            status: "picked_up",
            server_time: "2026-12-29T06:10:00.000Z"
        }
    };
    const { app } = createGuardianApp({ journey });

    const response = await request(app)
        .get("/api/v1/guardian/me/students")
        .set("Authorization", `Bearer ${createToken()}`);

    assert.equal(response.status, 200);
    assert.equal(response.body.data[0].journey.status_label, "On the way to school");
});

test("guardian journey lookup excludes routes belonging to another school", async () => {
    const journey = {
        routeStop: { id: 3, student_id: 44, route_id: 12, planned_time: "06:30:00" },
        route: { id: 12, plan_id: 13 },
        plan: { id: 13, school_id: 99, direction: "AM" },
        trip: {
            id: 15,
            route_id: 12,
            trip_date: "2026-12-29",
            state: "completed"
        },
        event: {
            id: 18,
            trip_id: 15,
            student_id: 44,
            status: "picked_up",
            server_time: "2026-12-29T06:10:00.000Z"
        }
    };
    const { app } = createGuardianApp({ journey });

    const response = await request(app)
        .get("/api/v1/guardian/me/students")
        .set("Authorization", `Bearer ${createToken()}`);

    assert.equal(response.status, 200);
    assert.equal(response.body.data[0].journey, null);
});

test("guardian can submit a pickup location for a linked student", async () => {
    const { app, getCreatedPickup } = createGuardianApp();
    const response = await request(app)
        .post("/api/v1/guardian/me/students/44/pickup-points")
        .set("Authorization", `Bearer ${createToken()}`)
        .send({ label: "Home gate", latitude: 0.31, longitude: 32.51 });

    assert.equal(response.status, 201);
    assert.equal(response.body.data.label, "Home gate");
    assert.equal(getCreatedPickup().student_id, 44);
    assert.equal(getCreatedPickup().is_active, true);
});

test("guardian cannot submit a pickup location for an unlinked student", async () => {
    const { app } = createGuardianApp();
    const response = await request(app)
        .post("/api/v1/guardian/me/students/45/pickup-points")
        .set("Authorization", `Bearer ${createToken()}`)
        .send({ label: "Other home", latitude: 0.31, longitude: 32.51 });

    assert.equal(response.status, 404);
});

test("guardian pickup submission validates coordinates", async () => {
    const { app } = createGuardianApp();
    const response = await request(app)
        .post("/api/v1/guardian/me/students/44/pickup-points")
        .set("Authorization", `Bearer ${createToken()}`)
        .send({ label: "Home gate", latitude: 120, longitude: 32.51 });

    assert.equal(response.status, 400);
});

test("guardian can update a pickup location belonging to their linked student", async () => {
    const { app, getUpdatedPickup } = createGuardianApp();
    const response = await request(app)
        .patch("/api/v1/guardian/me/students/44/pickup-points/8")
        .set("Authorization", `Bearer ${createToken()}`)
        .send({ label: "New home gate", latitude: 0.32, longitude: 32.52 });

    assert.equal(response.status, 200);
    assert.equal(response.body.message, "Pickup location updated successfully.");
    assert.deepEqual(getUpdatedPickup(), {
        label: "New home gate",
        latitude: 0.32,
        longitude: 32.52
    });
});

test("guardian endpoint rejects unauthenticated requests", async () => {
    const { app } = createGuardianApp();
    const response = await request(app).get("/api/v1/guardian/me/students");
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


test("guardian journey view includes management-published disruption notices", async () => {
    const journey = {
        routeStop: { id: 1, route_id: 5, student_id: 44, planned_time: "06:45" },
        route: { id: 5, plan_id: 6 },
        plan: { id: 6, school_id: 3, direction: "AM" },
        trip: { id: 9, trip_date: "2026-12-29", state: "interrupted" },
        event: null,
        incidents: [{
            incident_type: "vehicle_breakdown",
            guardian_message: "A replacement minibus has been arranged.",
            estimated_delay_minutes: null,
            state: "open",
            reported_at: new Date("2026-12-29T06:50:00Z")
        }]
    };
    const { app } = createGuardianApp({ journey });
    const response = await request(app)
        .get("/api/v1/guardian/me/students")
        .set("Authorization", `Bearer ${createToken()}`);

    assert.equal(response.status, 200);
    assert.equal(response.body.data[0].journey.trip_state, "interrupted");
    assert.equal(response.body.data[0].journey.status_label, "Journey interrupted — contact school");
    assert.equal(response.body.data[0].journey.service_notices[0].message, "A replacement minibus has been arranged.");
});
