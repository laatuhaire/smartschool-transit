import { test } from "node:test";
import assert from "node:assert/strict";
import jwt from "jsonwebtoken";
import { createApp } from "../src/app.js";

process.env.JWT_SECRET = "smartschool-transit-test-secret-key-2026-strong";

function token(id, role, schoolId) {
    return jwt.sign({ id, role, school_id: schoolId }, process.env.JWT_SECRET, { expiresIn: "1h" });
}

function createModels() {
    const trips = [
        { id: 9, route_id: 3, driver_id: 5, vehicle_id: 2, trip_date: "2026-12-26", state: "scheduled" },
        { id: 10, route_id: 6, driver_id: 6, vehicle_id: 3, trip_date: "2026-12-26", state: "scheduled" }
    ];
    const routes = [
        { id: 3, plan_id: 4 },
        { id: 6, plan_id: 7 }
    ];
    const plans = [
        { id: 4, school_id: 10, direction: "pickup", status: "approved", effective_from: "2026-01-01", effective_until: null, is_valid: true, created_at: "2026-01-01T00:00:00.000Z" },
        { id: 7, school_id: 20, direction: "dropoff", status: "approved", effective_from: "2026-01-01", effective_until: null, is_valid: true, created_at: "2026-01-02T00:00:00.000Z" }
    ];

    const users = {
        1: { id: 1, school_id: 10, status: "active", role: { id: 2, name: "Transport Administrator" } },
        2: { id: 2, school_id: 10, status: "active", role: { id: 3, name: "Driver" } },
        3: { id: 3, school_id: 20, status: "active", role: { id: 1, name: "System Administrator" } },
        4: { id: 4, school_id: 10, status: "active", role: { id: 3, name: "Driver" } },
        5: { id: 5, school_id: 10, status: "active", role: { id: 4, name: "Parent/Guardian" } }
    };

    return {
        Role: {},
        User: { findByPk: async id => users[Number(id)] ?? null },
        Guardian: { findOne: async ({ where }) => Number(where.user_id) === 5 ? { id: 1, user_id: 5, school_id: 10 } : null },
        Driver: {
            findOne: async ({ where }) => ({ 2: { id: 5, user_id: 2 }, 4: { id: 6, user_id: 4 } })[Number(where.user_id)] ?? null
        },
        Trip: {
            findByPk: async id => trips.find(item => item.id === Number(id)) ?? null,
            findAll: async ({ where } = {}) => where?.driver_id
                ? trips.filter(item => item.driver_id === Number(where.driver_id))
                : trips
        },
        Route: { findByPk: async id => routes.find(item => item.id === Number(id)) ?? null },
        Plan: {
            findByPk: async id => plans.find(item => item.id === Number(id)) ?? null,
            findAll: async ({ where } = {}) => where?.school_id
                ? plans.filter(item => item.school_id === Number(where.school_id))
                : plans
        }
    };
}

async function graphqlRequest(models, query, credentials) {
    const app = createApp(models);
    const server = app.listen(0);
    try {
        const headers = { "Content-Type": "application/json" };
        if (credentials) headers.Authorization = `Bearer ${credentials}`;
        const response = await fetch(`http://127.0.0.1:${server.address().port}/api/v1/graphql`, {
            method: "POST",
            headers,
            body: JSON.stringify({ query })
        });
        return { status: response.status, body: await response.json() };
    } finally {
        await new Promise((resolve, reject) => server.close(error => error ? reject(error) : resolve()));
    }
}

test("GraphQL rejects unauthenticated requests", async () => {
    const result = await graphqlRequest(createModels(), "{ trips { id } }");
    assert.equal(result.status, 401);
});

test("Transport Administrator sees only plans and trips belonging to their school", async () => {
    const credentials = token(1, "Transport Administrator", 10);
    const result = await graphqlRequest(createModels(), "{ trips { id } plans { id school_id } }", credentials);
    assert.equal(result.status, 200);
    assert.deepEqual(result.body.data.trips.map(item => item.id), [9]);
    assert.deepEqual(result.body.data.plans.map(item => item.id), [4]);
});

test("System Administrator can view only trips and plans for their own school", async () => {
    const credentials = token(3, "System Administrator", 20);
    const result = await graphqlRequest(createModels(), "{ trips { id } plans { id school_id } }", credentials);
    assert.equal(result.status, 200);
    assert.deepEqual(result.body.data.trips.map(item => item.id), [10]);
    assert.deepEqual(result.body.data.plans.map(item => item.id), [7]);
});

test("Driver sees only trips assigned to their driver profile", async () => {
    const credentials = token(2, "Driver", 10);
    const result = await graphqlRequest(createModels(), "{ trips { id driver_id } }", credentials);
    assert.equal(result.status, 200);
    assert.deepEqual(result.body.data.trips.map(item => item.id), [9]);
});

test("Driver cannot retrieve another driver's trip", async () => {
    const credentials = token(2, "Driver", 10);
    const result = await graphqlRequest(createModels(), "{ trip(id: 10) { id } }", credentials);
    assert.equal(result.status, 200);
    assert.ok(result.body.errors?.length);
});

test("Transport Administrator cannot retrieve another school's plan", async () => {
    const credentials = token(1, "Transport Administrator", 10);
    const result = await graphqlRequest(createModels(), "{ plan(id: 7) { id school_id } }", credentials);
    assert.equal(result.status, 200);
    assert.ok(result.body.errors?.length);
});

test("GraphQL retrieves an individual trip and plan", async () => {
    const credentials = token(1, "Transport Administrator", 10);
    const result = await graphqlRequest(createModels(), "{ trip(id: 9) { id state } plan(id: 4) { id direction } }", credentials);
    assert.equal(result.status, 200);
    assert.equal(result.body.data.trip.id, 9);
    assert.equal(result.body.data.plan.id, 4);
});

test("Parent/Guardian cannot access GraphQL trip or plan queries", async () => {
    const credentials = token(5, "Parent/Guardian", 10);

    const tripsResult = await graphqlRequest(
        createModels(),
        "{ trips { id } }",
        credentials
    );
    assert.equal(tripsResult.status, 200);
    assert.ok(tripsResult.body.errors?.length);
    assert.equal(tripsResult.body.data, null);

    const plansResult = await graphqlRequest(
        createModels(),
        "{ plans { id } }",
        credentials
    );
    assert.equal(plansResult.status, 200);
    assert.ok(plansResult.body.errors?.length);
    assert.equal(plansResult.body.data, null);
});

test("GraphQL rejects requests without a query document", async () => {
    const app = createApp(createModels());
    const server = app.listen(0);

    try {
        const response = await fetch(
            `http://127.0.0.1:${server.address().port}/api/v1/graphql`,
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token(1, "Transport Administrator", 10)}`
                },
                body: JSON.stringify({ query: " " })
            }
        );

        assert.equal(response.status, 400);
        const body = await response.json();
        assert.match(body.errors[0].message, /query is required/i);
    } finally {
        await new Promise((resolve, reject) =>
            server.close(error => error ? reject(error) : resolve())
        );
    }
});