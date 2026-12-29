import { test } from "node:test";
import assert from "node:assert/strict";
import { Op } from "sequelize";
import jwt from "jsonwebtoken";
import { createApp } from "../src/app.js";

process.env.JWT_SECRET = "smartschool-transit-test-secret-key-2026-strong";

function record(data) {
    return {
        ...data,
        toJSON() {
            return { ...this };
        },
        update: async function (updates, updateOptions = {}) {
            this.lastUpdateOptions = updateOptions;
            Object.assign(this, updates);
            return this;
        }
    };
}

function createMockModels(options = {}) {
    const students = options.students ?? [
        {
            id: 1,
            school_id: 10,
            ride_limit_minutes: 30,
            status: "active"
        },
        {
            id: 2,
            school_id: 10,
            ride_limit_minutes: 30,
            status: "active"
        }
    ];

    const pickupPoints = options.pickupPoints ?? [
        {
            id: 1,
            student_id: 1,
            latitude: 0.31,
            longitude: 32.58,
            is_active: true
        },
        {
            id: 2,
            student_id: 2,
            latitude: 0.32,
            longitude: 32.59,
            is_active: true
        }
    ];

    const vehicles = options.vehicles ?? [
        {
            id: 1,
            school_id: 10,
            passenger_seats: 2,
            km_per_litre: 10,
            status: "active"
        }
    ];

    const plans = options.plans ?? [];
    const routes = options.routes ?? [];
    const stops = options.stops ?? [];
    const transactionCalls = options.transactionCalls ?? [];

    return {
        User: {
            findByPk: async () => ({
                id: 1,
                school_id: 10,
                status: "active",
                role: {
                    id: 2,
                    name: "Transport Administrator"
                }
            })
        },

        School: {
            findByPk: async id => Number(id) === 10
                ? (options.school ?? { id: 10, latitude: 0.30, longitude: 32.57 })
                : null
        },

        SchoolSetting: {
            findOne: async () => options.noSettings ? null : {
                school_id: 10,
                ride_limit_minutes: 30,
                planning_buffer_percent: 10,
                dwell_seconds: 30,
                earliest_pickup_time: "06:00:00",
                arrival_window_start: "07:00:00",
                arrival_window_end: "08:00:00",
                dismissal_time: "16:00:00",
                max_wait_stop_minutes: 5,
                ...(options.settings ?? {})
            }
        },

        Student: {
            findAll: async () => students
        },

        PickupPoint: {
            findAll: async () => pickupPoints
        },

        Vehicle: {
            findAll: async query => vehicles.filter(vehicle => {
                const activeFilter = query?.where?.status?.[Op.iLike];
                return !activeFilter ||
                    String(vehicle.status).toLowerCase() === activeFilter.toLowerCase();
            })
        },

        Absence: {
            findAll: async () => []
        },

        Plan: {
            sequelize: {
                transaction: async callback => {
                    const transaction = { LOCK: { UPDATE: "UPDATE" } };
                    transactionCalls.push(transaction);
                    return callback(transaction);
                }
            },
            create: async data => {
                const plan = record({ id: plans.length + 1, ...data });
                plans.push(plan);
                return plan;
            },
            findAll: async () => plans,
            findByPk: async id =>
                plans.find(plan => Number(plan.id) === Number(id)) ?? null
        },

        Route: {
            create: async data => {
                const route = record({ id: routes.length + 1, ...data });
                routes.push(route);
                return route;
            },
            findAll: async () => routes,
            findByPk: async id =>
                routes.find(route => Number(route.id) === Number(id)) ?? null
        },

        RouteStop: {
            create: async data => {
                const stop = record({ id: stops.length + 1, ...data });
                stops.push(stop);
                return stop;
            },
            findAll: async (query = {}) => {
                const result = [...stops];
                if (query.order?.[0]?.[0] === "sequence_number") {
                    result.sort((a, b) =>
                        Number(a.sequence_number) - Number(b.sequence_number)
                    );
                }
                return result;
            }
        }
    };
}

function createToken(overrides = {}) {
    return jwt.sign({
        id: 1,
        role: "Transport Administrator",
        school_id: 10,
        ...overrides
    }, process.env.JWT_SECRET, { expiresIn: "1h" });
}

async function makeRequest(models, method, path, options = {}) {
    const app = createApp(models);
    const server = app.listen(0);

    try {
        const headers = { "Content-Type": "application/json" };

        if (options.token) {
            headers.Authorization = `Bearer ${options.token}`;
        }

        return await fetch(
            `http://127.0.0.1:${server.address().port}${path}`,
            {
                method,
                headers,
                body: options.body ? JSON.stringify(options.body) : undefined
            }
        );
    } finally {
        await new Promise((resolve, reject) => {
            server.close(error => error ? reject(error) : resolve());
        });
    }
}

test("route plan generation requires authentication", async () => {
    const response = await makeRequest(
        createMockModels(),
        "POST",
        "/api/v1/plans/generate",
        {
            body: {
                direction: "AM",
                effective_from: "2026-12-21"
            }
        }
    );

    assert.equal(response.status, 401);
});

test("route plan generation creates a draft plan with routes and ordered stops", async () => {
    const models = createMockModels();

    const response = await makeRequest(
        models,
        "POST",
        "/api/v1/plans/generate",
        {
            token: createToken(),
            body: {
                direction: "AM",
                effective_from: "2026-12-21"
            }
        }
    );

    const body = await response.json();

    assert.equal(response.status, 201);
    assert.equal(body.plan.status, "draft");
    assert.equal(body.plan.effective_until, null);
    assert.equal(body.plan.is_valid, false);
    assert.equal(body.routes.length, 1);
    assert.equal(body.routes[0].seats_used, 2);
    assert.equal(body.routes[0].stops.length, 2);
    assert.equal(body.routes[0].stops[0].sequence_number, 1);
    assert.equal(body.routes[0].stops[1].sequence_number, 2);
    assert.equal(body.estimates.assumed_average_speed_kmh, 25);
});

test("route planning includes legacy vehicles with capitalized Active status", async () => {
    const models = createMockModels({
        vehicles: [{
            id: 1,
            school_id: 10,
            passenger_seats: 2,
            km_per_litre: 10,
            status: "Active"
        }]
    });

    const response = await makeRequest(
        models,
        "POST",
        "/api/v1/plans/generate",
        {
            token: createToken(),
            body: {
                direction: "AM",
                effective_from: "2026-12-21"
            }
        }
    );

    const body = await response.json();

    assert.equal(response.status, 201);
    assert.equal(body.routes.length, 1);
    assert.equal(body.routes[0].seats_used, 2);
});

test("route plan generation rejects an invalid direction", async () => {
    const response = await makeRequest(
        createMockModels(),
        "POST",
        "/api/v1/plans/generate",
        {
            token: createToken(),
            body: {
                direction: "NIGHT",
                effective_from: "2026-12-21"
            }
        }
    );

    assert.equal(response.status, 400);
});

test("route plan generation rejects insufficient vehicle capacity", async () => {
    const models = createMockModels({
        vehicles: [{
            id: 1,
            school_id: 10,
            passenger_seats: 1,
            km_per_litre: 10,
            status: "active"
        }]
    });

    const response = await makeRequest(
        models,
        "POST",
        "/api/v1/plans/generate",
        {
            token: createToken(),
            body: {
                direction: "AM",
                effective_from: "2026-12-21"
            }
        }
    );

    const body = await response.json();

    assert.equal(response.status, 400);
    assert.equal(body.eligible_students, 2);
    assert.equal(body.available_seats, 1);
});

test("route plan generation requires school settings", async () => {
    const response = await makeRequest(
        createMockModels({ noSettings: true }),
        "POST",
        "/api/v1/plans/generate",
        {
            token: createToken(),
            body: {
                direction: "AM",
                effective_from: "2026-12-21"
            }
        }
    );

    assert.equal(response.status, 400);
});

test("administrator cannot retrieve another school's plan", async () => {
    const models = createMockModels({
        plans: [{
            id: 5,
            school_id: 20,
            direction: "AM",
            status: "draft"
        }]
    });

    const response = await makeRequest(
        models,
        "GET",
        "/api/v1/plans/5",
        { token: createToken() }
    );

    assert.equal(response.status, 403);
});

test("route stop reordering rejects incomplete student lists", async () => {
    const models = createMockModels({
        plans: [{
            id: 1,
            school_id: 10,
            direction: "AM",
            status: "draft"
        }],
        routes: [{
            id: 1,
            plan_id: 1,
            vehicle_id: 1
        }],
        stops: [
            record({ id: 1, route_id: 1, student_id: 1, sequence_number: 1 }),
            record({ id: 2, route_id: 1, student_id: 2, sequence_number: 2 })
        ]
    });

    const response = await makeRequest(
        models,
        "PATCH",
        "/api/v1/routes/1/stops/order",
        {
            token: createToken(),
            body: { student_ids: [1] }
        }
    );

    assert.equal(response.status, 400);
});

test("route stop reordering updates the sequence", async () => {
    const models = createMockModels({
        plans: [{
            id: 1,
            school_id: 10,
            direction: "AM",
            status: "draft"
        }],
        routes: [{
            id: 1,
            plan_id: 1,
            vehicle_id: 1
        }],
        stops: [
            record({ id: 1, route_id: 1, student_id: 1, sequence_number: 1 }),
            record({ id: 2, route_id: 1, student_id: 2, sequence_number: 2 })
        ]
    });

    const response = await makeRequest(
        models,
        "PATCH",
        "/api/v1/routes/1/stops/order",
        {
            token: createToken(),
            body: { student_ids: [2, 1] }
        }
    );

    const body = await response.json();

    assert.equal(response.status, 200);
    assert.equal(body.stops[0].student_id, 2);
    assert.equal(body.stops[0].sequence_number, 1);
    assert.equal(body.stops[1].student_id, 1);
    assert.equal(body.stops[1].sequence_number, 2);
});

// Sprint 4: plan review, approval and version history.

test("a complete draft plan can be approved", async () => {
    const plan = record({
        id: 1,
        school_id: 10,
        direction: "AM",
        status: "draft",
        effective_from: "2026-12-21",
        effective_until: null,
        is_valid: false,
        created_at: new Date("2026-12-18T08:00:00Z")
    });

    const models = createMockModels({
        plans: [plan],
        routes: [{ id: 1, plan_id: 1 }],
        stops: [{ id: 1, route_id: 1, sequence_number: 1 }]
    });

    const response = await makeRequest(
        models,
        "PATCH",
        "/api/v1/plans/1/approve",
        { token: createToken() }
    );

    assert.equal(response.status, 200);
    assert.equal(plan.status, "approved");
    assert.equal(plan.is_valid, true);
});

test("approving a new plan supersedes the previous approved plan", async () => {
    const previousPlan = record({
        id: 1,
        school_id: 10,
        direction: "AM",
        status: "approved",
        effective_from: "2026-12-01",
        effective_until: null,
        is_valid: true,
        created_at: new Date("2026-11-28T08:00:00Z")
    });

    const newPlan = record({
        id: 2,
        school_id: 10,
        direction: "AM",
        status: "draft",
        effective_from: "2026-12-21",
        effective_until: null,
        is_valid: false,
        created_at: new Date("2026-12-18T08:00:00Z")
    });

    const models = createMockModels({
        plans: [previousPlan, newPlan],
        routes: [{ id: 1, plan_id: 2 }],
        stops: [{ id: 1, route_id: 1, sequence_number: 1 }]
    });

    const response = await makeRequest(
        models,
        "PATCH",
        "/api/v1/plans/2/approve",
        { token: createToken() }
    );

    assert.equal(response.status, 200);
    assert.equal(previousPlan.status, "superseded");
    assert.equal(previousPlan.is_valid, false);
    assert.equal(previousPlan.effective_until, "2026-12-20");
    assert.equal(newPlan.status, "approved");
    assert.equal(newPlan.is_valid, true);
});

test("a plan with a journey above the preferred time target can still be approved", async () => {
    const plan = record({
        id: 1,
        school_id: 10,
        direction: "AM",
        status: "draft",
        effective_from: "2026-12-21",
        effective_until: null,
        is_valid: false,
        created_at: new Date()
    });

    const models = createMockModels({
        plans: [plan],
        routes: [{ id: 1, plan_id: 1 }],
        stops: [{
            id: 1,
            route_id: 1,
            student_id: 1,
            sequence_number: 1,
            planned_ride_minutes: 42
        }]
    });

    const response = await makeRequest(
        models,
        "PATCH",
        "/api/v1/plans/1/approve",
        { token: createToken() }
    );

    assert.equal(response.status, 200);
    assert.equal(plan.status, "approved");
    assert.equal(plan.is_valid, true);
});

test("a draft plan without routes cannot be approved", async () => {
    const plan = record({
        id: 1,
        school_id: 10,
        direction: "AM",
        status: "draft",
        effective_from: "2026-12-21",
        effective_until: null,
        is_valid: false,
        created_at: new Date()
    });

    const models = createMockModels({ plans: [plan] });

    const response = await makeRequest(
        models,
        "PATCH",
        "/api/v1/plans/1/approve",
        { token: createToken() }
    );

    assert.equal(response.status, 409);
    assert.equal(plan.status, "draft");
});

test("a draft plan can be rejected", async () => {
    const plan = record({
        id: 1,
        school_id: 10,
        direction: "AM",
        status: "draft",
        effective_from: "2026-12-21",
        effective_until: null,
        is_valid: false,
        created_at: new Date()
    });

    const models = createMockModels({ plans: [plan] });

    const response = await makeRequest(
        models,
        "PATCH",
        "/api/v1/plans/1/reject",
        { token: createToken() }
    );

    assert.equal(response.status, 200);
    assert.equal(plan.status, "rejected");
    assert.equal(plan.is_valid, false);
});

test("plan history returns retained plans for the same school and direction", async () => {
    const olderPlan = record({
        id: 1,
        school_id: 10,
        direction: "AM",
        status: "superseded",
        effective_from: "2026-12-01",
        effective_until: "2026-12-20",
        is_valid: false,
        created_at: new Date("2026-11-28T08:00:00Z")
    });

    const currentPlan = record({
        id: 2,
        school_id: 10,
        direction: "AM",
        status: "approved",
        effective_from: "2026-12-21",
        effective_until: null,
        is_valid: true,
        created_at: new Date("2026-12-18T08:00:00Z")
    });

    const otherDirection = record({
        id: 3,
        school_id: 10,
        direction: "PM",
        status: "approved",
        effective_from: "2026-12-21",
        effective_until: null,
        is_valid: true,
        created_at: new Date("2026-12-18T09:00:00Z")
    });

    const models = createMockModels({
        plans: [olderPlan, currentPlan, otherDirection]
    });

    const response = await makeRequest(
        models,
        "GET",
        "/api/v1/plans/2/history",
        { token: createToken() }
    );

    assert.equal(response.status, 200);

    const body = await response.json();
    assert.equal(body.plans.length, 2);
    assert.ok(body.plans.every(item => item.direction === "AM"));
});

test("an approved plan cannot be rejected again", async () => {
    const plan = record({
        id: 1,
        school_id: 10,
        direction: "AM",
        status: "approved",
        effective_from: "2026-12-21",
        effective_until: null,
        is_valid: true,
        created_at: new Date()
    });

    const models = createMockModels({ plans: [plan] });

    const response = await makeRequest(
        models,
        "PATCH",
        "/api/v1/plans/1/reject",
        { token: createToken() }
    );

    assert.equal(response.status, 409);
    assert.equal(plan.status, "approved");
    assert.equal(plan.is_valid, true);
});


test("route plan generation reports direct ride-limit pre-check results", async () => {
    const models = createMockModels({
        students: [{
            id: 1,
            school_id: 10,
            ride_limit_minutes: 10,
            status: "active"
        }],
        pickupPoints: [{
            id: 1,
            student_id: 1,
            latitude: 0.9,
            longitude: 32.58,
            is_active: true
        }],
        vehicles: [{
            id: 1,
            school_id: 10,
            passenger_seats: 2,
            km_per_litre: 10,
            status: "active"
        }]
    });

    const response = await makeRequest(
        models,
        "POST",
        "/api/v1/plans/generate",
        {
            token: createToken(),
            body: {
                direction: "AM",
                effective_from: "2026-12-21"
            }
        }
    );

    const body = await response.json();

    assert.equal(response.status, 201);
    assert.equal(body.ride_limit_precheck.method, "Haversine straight-line distance");
    assert.equal(body.ride_limit_precheck.students.length, 1);
    assert.equal(body.ride_limit_precheck.students[0].student_id, 1);
    assert.equal(body.ride_limit_precheck.students[0].ride_limit_minutes, 10);
    assert.equal(body.ride_limit_precheck.students[0].exceeds_ride_limit, true);
    assert.equal(body.ride_limit_precheck.exceeded_count, 1);
});


test("route plan generation identifies students within the direct ride limit", async () => {
    const response = await makeRequest(
        createMockModels(),
        "POST",
        "/api/v1/plans/generate",
        {
            token: createToken(),
            body: {
                direction: "AM",
                effective_from: "2026-12-21"
            }
        }
    );

    const body = await response.json();

    assert.equal(response.status, 201);
    assert.equal(body.ride_limit_precheck.students.length, 2);
    assert.equal(
        body.ride_limit_precheck.students.every(student => !student.exceeds_ride_limit),
        true
    );
    assert.equal(body.ride_limit_precheck.exceeded_count, 0);
});


test("student grouping is deterministic and seeds each group with the farthest pickup", async () => {
    async function generate(options) {
        const response = await makeRequest(
            createMockModels(options),
            "POST",
            "/api/v1/plans/generate",
            {
                token: createToken(),
                body: {
                    direction: "AM",
                    effective_from: "2026-12-21"
                }
            }
        );

        assert.equal(response.status, 201);
        const body = await response.json();

        return body.routes.map(route =>
            route.stops.map(stop => Number(stop.student_id)).sort((a, b) => a - b)
        );
    }

    const students = [
        { id: 1, school_id: 10, ride_limit_minutes: 30, status: "active" },
        { id: 2, school_id: 10, ride_limit_minutes: 30, status: "active" },
        { id: 3, school_id: 10, ride_limit_minutes: 30, status: "active" },
        { id: 4, school_id: 10, ride_limit_minutes: 30, status: "active" }
    ];
    const pickupPoints = [
        { id: 1, student_id: 1, latitude: 0.31, longitude: 32.58, is_active: true },
        { id: 2, student_id: 2, latitude: 0.32, longitude: 32.59, is_active: true },
        { id: 3, student_id: 3, latitude: 0.80, longitude: 32.58, is_active: true },
        { id: 4, student_id: 4, latitude: 0.81, longitude: 32.59, is_active: true }
    ];
    const vehicles = [
        { id: 1, school_id: 10, passenger_seats: 2, km_per_litre: 10, status: "active" },
        { id: 2, school_id: 10, passenger_seats: 2, km_per_litre: 10, status: "active" }
    ];

    const first = await generate({ students, pickupPoints, vehicles });
    const shuffled = await generate({
        students: [...students].reverse(),
        pickupPoints: [...pickupPoints].reverse(),
        vehicles: [...vehicles].reverse()
    });

    assert.deepEqual(first, shuffled);
    assert.deepEqual(first[0], [3, 4]);
    assert.deepEqual(first[1], [1, 2]);
});


test("route plan generation reports inactive-vehicle capacity shortfalls and unassigned students", async () => {
    const models = createMockModels({
        vehicles: [
            {
                id: 1,
                school_id: 10,
                passenger_seats: 1,
                km_per_litre: 10,
                status: "active"
            },
            {
                id: 2,
                school_id: 10,
                passenger_seats: 20,
                km_per_litre: 10,
                status: "inactive"
            }
        ]
    });

    const response = await makeRequest(
        models,
        "POST",
        "/api/v1/plans/generate",
        {
            token: createToken(),
            body: {
                direction: "AM",
                effective_from: "2026-12-21"
            }
        }
    );

    const body = await response.json();

    assert.equal(response.status, 400);
    assert.equal(body.eligible_students, 2);
    assert.equal(body.available_seats, 1);
    assert.equal(body.capacity_shortfall, 1);
    assert.deepEqual(body.unassigned_student_ids, [1, 2]);
});

test("route plan generation never assigns more students than active vehicle seats", async () => {
    const models = createMockModels({
        vehicles: [
            {
                id: 2,
                school_id: 10,
                passenger_seats: 1,
                km_per_litre: 10,
                status: "active"
            },
            {
                id: 1,
                school_id: 10,
                passenger_seats: 1,
                km_per_litre: 10,
                status: "active"
            },
            {
                id: 3,
                school_id: 10,
                passenger_seats: 10,
                km_per_litre: 10,
                status: "inactive"
            }
        ]
    });

    const response = await makeRequest(
        models,
        "POST",
        "/api/v1/plans/generate",
        {
            token: createToken(),
            body: {
                direction: "AM",
                effective_from: "2026-12-21"
            }
        }
    );

    const body = await response.json();

    assert.equal(response.status, 201);
    assert.equal(body.routes.length, 2);
    assert.equal(body.routes.every(route => route.seats_used <= 1), true);
    assert.deepEqual(
        body.routes.map(route => Number(route.vehicle_id)),
        [1, 2]
    );
});


test("AM pickup sequencing starts at the farthest stop while PM dropoff starts nearest school", async () => {
    const students = [
        { id: 1, school_id: 10, ride_limit_minutes: 600, status: "active" },
        { id: 2, school_id: 10, ride_limit_minutes: 600, status: "active" }
    ];
    const pickupPoints = [
        { id: 1, student_id: 1, latitude: 0.31, longitude: 32.58, is_active: true },
        { id: 2, student_id: 2, latitude: 0.90, longitude: 32.58, is_active: true }
    ];
    const vehicles = [{
        id: 1, school_id: 10, passenger_seats: 2, km_per_litre: 10, status: "active"
    }];

    async function generate(direction) {
        const response = await makeRequest(
            createMockModels({ students, pickupPoints, vehicles }),
            "POST",
            "/api/v1/plans/generate",
            {
                token: createToken(),
                body: { direction, effective_from: "2026-12-21" }
            }
        );
        assert.equal(response.status, 201);
        return response.json();
    }

    const am = await generate("AM");
    const pm = await generate("PM");

    assert.deepEqual(
        am.routes[0].stops.map(stop => Number(stop.student_id)),
        [2, 1]
    );
    assert.deepEqual(
        pm.routes[0].stops.map(stop => Number(stop.student_id)),
        [1, 2]
    );
});

test("planning buffer increases estimated ride times and route duration", async () => {
    const students = [{
        id: 1, school_id: 10, ride_limit_minutes: 600, status: "active"
    }];
    const pickupPoints = [{
        id: 1, student_id: 1, latitude: 0.90, longitude: 32.58, is_active: true
    }];
    const vehicles = [{
        id: 1, school_id: 10, passenger_seats: 2, km_per_litre: 10, status: "active"
    }];

    async function generate(buffer) {
        const response = await makeRequest(
            createMockModels({
                students,
                pickupPoints,
                vehicles,
                settings: { planning_buffer_percent: buffer }
            }),
            "POST",
            "/api/v1/plans/generate",
            {
                token: createToken(),
                body: { direction: "AM", effective_from: "2026-12-21" }
            }
        );
        assert.equal(response.status, 201);
        return response.json();
    }

    const withoutBuffer = await generate(0);
    const withBuffer = await generate(50);

    assert.ok(
        withBuffer.routes[0].stops[0].planned_ride_minutes >
        withoutBuffer.routes[0].stops[0].planned_ride_minutes
    );
    assert.ok(
        withBuffer.routes[0].estimated_minutes >
        withoutBuffer.routes[0].estimated_minutes
    );
});

test("AM plan exposes arrival-window violations", async () => {
    const response = await makeRequest(
        createMockModels({
            students: [{
                id: 1, school_id: 10, ride_limit_minutes: 600, status: "active"
            }],
            pickupPoints: [{
                id: 1, student_id: 1, latitude: 0.90, longitude: 32.58, is_active: true
            }],
            vehicles: [{
                id: 1, school_id: 10, passenger_seats: 2, km_per_litre: 10, status: "active"
            }],
            settings: { planning_buffer_percent: 0 }
        }),
        "POST",
        "/api/v1/plans/generate",
        {
            token: createToken(),
            body: { direction: "AM", effective_from: "2026-12-21" }
        }
    );

    const body = await response.json();

    assert.equal(response.status, 201);
    assert.equal(body.routes[0].arrival_window.violated, true);
    assert.ok(
        body.routes[0].arrival_window.estimated_school_arrival_time >
        body.routes[0].arrival_window.end
    );
});

test("route plan generation rejects invalid school and pickup coordinates", async () => {
    const invalidSchool = await makeRequest(
        createMockModels({
            school: { id: 10, latitude: 95, longitude: 32.57 }
        }),
        "POST",
        "/api/v1/plans/generate",
        {
            token: createToken(),
            body: { direction: "AM", effective_from: "2026-12-21" }
        }
    );
    assert.equal(invalidSchool.status, 400);

    const invalidPickup = await makeRequest(
        createMockModels({
            pickupPoints: [
                { id: 1, student_id: 1, latitude: 100, longitude: 32.58, is_active: true },
                { id: 2, student_id: 2, latitude: 0.32, longitude: 32.59, is_active: true }
            ]
        }),
        "POST",
        "/api/v1/plans/generate",
        {
            token: createToken(),
            body: { direction: "AM", effective_from: "2026-12-21" }
        }
    );
    const pickupBody = await invalidPickup.json();
    assert.equal(invalidPickup.status, 400);
    assert.deepEqual(pickupBody.invalid_student_ids, [1]);
});

test("route plan generation rejects invalid planning settings", async () => {
    const response = await makeRequest(
        createMockModels({
            settings: { planning_buffer_percent: -1 }
        }),
        "POST",
        "/api/v1/plans/generate",
        {
            token: createToken(),
            body: { direction: "AM", effective_from: "2026-12-21" }
        }
    );

    assert.equal(response.status, 400);
});
