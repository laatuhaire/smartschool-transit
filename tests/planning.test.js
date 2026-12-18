import { test } from "node:test";
import assert from "node:assert/strict";
import jwt from "jsonwebtoken";
import { createApp } from "../src/app.js";

process.env.JWT_SECRET = "smartschool-transit-test-secret-key-2026-strong";

function record(data) {
    return {
        ...data,
        toJSON() {
            return { ...this };
        },
        update: async function (updates) {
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
                ? { id: 10, latitude: 0.30, longitude: 32.57 }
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
                max_wait_stop_minutes: 5
            }
        },

        Student: {
            findAll: async () => students
        },

        PickupPoint: {
            findAll: async () => pickupPoints
        },

        Vehicle: {
            findAll: async () => vehicles
        },

        Absence: {
            findAll: async () => []
        },

        Plan: {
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
    assert.equal(body.plan.is_valid, false);
    assert.equal(body.routes.length, 1);
    assert.equal(body.routes[0].seats_used, 2);
    assert.equal(body.routes[0].stops.length, 2);
    assert.equal(body.routes[0].stops[0].sequence_number, 1);
    assert.equal(body.routes[0].stops[1].sequence_number, 2);
    assert.equal(body.estimates.assumed_average_speed_kmh, 25);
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
