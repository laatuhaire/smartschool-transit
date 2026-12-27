import { test } from "node:test";
import assert from "node:assert/strict";
import jwt from "jsonwebtoken";
import { createApp } from "../src/app.js";

process.env.JWT_SECRET = "smartschool-transit-test-secret-key-2026-strong";

function createToken(role = "Transport Administrator", schoolId = 10) {
    return jwt.sign({
        id: 1,
        role,
        school_id: schoolId
    }, process.env.JWT_SECRET, { expiresIn: "1h" });
}

function makeTrip(id, routeId, state = "scheduled") {
    return {
        id,
        route_id: routeId,
        state,
        trip_date: "2026-12-26"
    };
}

function makeIncident(id, tripId, state = "open") {
    return {
        id,
        trip_id: tripId,
        state,
        reported_at: "2026-12-26T08:00:00.000Z",
        incident_type: "delay"
    };
}

function createModels(role = "Transport Administrator", schoolId = 10) {
    const trips = [
        makeTrip(101, 201, "scheduled"),
        makeTrip(102, 202, "completed")
    ];

    const routes = [
        { id: 201, plan_id: 301 },
        { id: 202, plan_id: 302 }
    ];

    const plans = [
        { id: 301, school_id: 10 },
        { id: 302, school_id: 20 }
    ];

    const incidents = [
        makeIncident(401, 101, "open"),
        makeIncident(402, 102, "resolved")
    ];

    return {
        User: {
            findByPk: async id => Number(id) === 1
                ? {
                    id: 1,
                    school_id: schoolId,
                    status: "active",
                    role: { id: 2, name: role }
                }
                : null
        },
        Role: {},
        Guardian: {
            findOne: async () => null
        },
        Trip: {
            findAll: async () => trips,
            findByPk: async id =>
                trips.find(item => Number(item.id) === Number(id)) ?? null
        },
        Route: {
            findByPk: async id =>
                routes.find(item => Number(item.id) === Number(id)) ?? null
        },
        Plan: {
            findByPk: async id =>
                plans.find(item => Number(item.id) === Number(id)) ?? null
        },
        Incident: {
            findAll: async query =>
                incidents.filter(item =>
                    Number(item.trip_id) === Number(query.where.trip_id)
                ),
            findByPk: async id =>
                incidents.find(item => Number(item.id) === Number(id)) ?? null
        }
    };
}

async function request(method, path, options = {}) {
    const models = options.models ?? createModels(options.role ?? "Transport Administrator", options.schoolId ?? 10);
    const auditEntryModel = options.auditEntryModel ?? {
        find: () => ({
            sort: () => ({
                limit: async () => []
            })
        }),
        create: async () => ({})
    };

    const app = createApp(models, { auditEntryModel });
    const server = app.listen(0);

    try {
        const headers = {
            "Content-Type": "application/json",
            Authorization: `Bearer ${createToken(
                options.role,
                options.schoolId ?? 10
            )}`
        };

        return await fetch(
            `http://127.0.0.1:${server.address().port}${path}`,
            { method, headers }
        );
    } finally {
        await new Promise((resolve, reject) => {
            server.close(error => error ? reject(error) : resolve());
        });
    }
}

test("trip reports include only trips belonging to the manager's school", async () => {
    const response = await request("GET", "/api/v1/reports/trips");

    assert.equal(response.status, 200);

    const body = await response.json();
    assert.equal(body.count, 1);
    assert.deepEqual(body.trips.map(trip => trip.id), [101]);
});

test("trip reports apply the status filter", async () => {
    const response = await request(
        "GET",
        "/api/v1/reports/trips?status=scheduled"
    );

    assert.equal(response.status, 200);

    const body = await response.json();
    assert.equal(body.count, 1);
    assert.equal(body.trips[0].state, "scheduled");
});

test("incident reports filter by state and enforce school scope", async () => {
    const response = await request(
        "GET",
        "/api/v1/reports/incidents?state=open"
    );

    assert.equal(response.status, 200);

    const body = await response.json();
    assert.equal(body.count, 1);
    assert.deepEqual(body.incidents.map(incident => incident.id), [401]);
});

test("audit reports include only authorised trip and incident events", async () => {
    const entries = [
        {
            actor_id: 1,
            action: "trip.started",
            entity: "Trip",
            entity_id: 101,
            time: "2026-12-26T08:00:00.000Z"
        },
        {
            actor_id: 1,
            action: "incident.reported",
            entity: "Incident",
            entity_id: 401,
            time: "2026-12-26T08:05:00.000Z"
        },
        {
            actor_id: 1,
            action: "trip.completed",
            entity: "Trip",
            entity_id: 102,
            time: "2026-12-26T09:00:00.000Z"
        },
        {
            actor_id: 1,
            action: "incident.reported",
            entity: "Incident",
            entity_id: 402,
            time: "2026-12-26T09:05:00.000Z"
        },
        {
            actor_id: 1,
            action: "user.created",
            entity: "User",
            entity_id: 900,
            time: "2026-12-26T09:10:00.000Z"
        }
    ];

    const auditEntryModel = {
        find: () => ({
            sort: () => ({
                limit: async () => entries
            })
        }),
        create: async () => ({})
    };

    const response = await request(
        "GET",
        "/api/v1/reports/audit",
        { auditEntryModel }
    );

    assert.equal(response.status, 200);

    const body = await response.json();
    assert.equal(body.count, 2);
    assert.deepEqual(
        body.entries.map(entry => entry.action).sort(),
        ["incident.reported", "trip.started"]
    );
});

test("audit reports return the authorised history for an individual trip", async () => {
    const entries = [
        { action: "trip.started", entity: "Trip", entity_id: 101, time: "2026-12-26T08:00:00.000Z" },
        { action: "incident.reported", entity: "Incident", entity_id: 401, time: "2026-12-26T08:05:00.000Z" },
        { action: "trip.completed", entity: "Trip", entity_id: 102, time: "2026-12-26T09:00:00.000Z" },
        { action: "incident.reported", entity: "Incident", entity_id: 402, time: "2026-12-26T09:05:00.000Z" }
    ];

    const auditEntryModel = {
        find: () => ({
            sort: () => ({
                limit: async () => entries
            })
        }),
        create: async () => ({})
    };

    const response = await request("GET", "/api/v1/reports/audit?trip_id=101", { auditEntryModel });
    assert.equal(response.status, 200);
    const body = await response.json();
    assert.equal(body.count, 2);
    assert.deepEqual(
        body.entries.map(entry => entry.action).sort(),
        ["incident.reported", "trip.started"]
    );

    const otherSchoolResponse = await request("GET", "/api/v1/reports/audit?trip_id=102", { auditEntryModel });
    assert.equal(otherSchoolResponse.status, 404);
});

test("audit reports apply MongoDB filters and remove the result limit", async () => {
    let capturedQuery;
    let capturedLimit;

    const auditEntryModel = {
        find: query => {
            capturedQuery = query;

            return {
                sort: () => ({
                    limit: async value => {
                        capturedLimit = value;
                        return [];
                    }
                })
            };
        },
        create: async () => ({})
    };

    const response = await request(
        "GET",
        "/api/v1/reports/audit?from=2026-12-26&to=2026-12-26&entity=Trip&action=trip.started",
        { auditEntryModel }
    );

    assert.equal(response.status, 200);
    assert.equal(capturedQuery.entity, "Trip");
    assert.equal(capturedQuery.action, "trip.started");
    assert.equal(capturedQuery.time.$gte.toISOString(), "2026-12-26T00:00:00.000Z");
    assert.equal(capturedQuery.time.$lt.toISOString(), "2026-12-27T00:00:00.000Z");
    assert.equal(capturedLimit, 0);
});
test("drivers cannot access management reports", async () => {
    const response = await request(
        "GET",
        "/api/v1/reports/trips",
        { role: "Driver" }
    );

    assert.equal(response.status, 403);
});

test("report endpoints reject dates that do not use YYYY-MM-DD format", async () => {
    const response = await request(
        "GET",
        "/api/v1/reports/trips?from=26-12-2026"
    );

    assert.equal(response.status, 400);
});
test("report endpoints reject impossible calendar dates", async () => {
    const response = await request(
        "GET",
        "/api/v1/reports/trips?from=2026-02-31"
    );

    assert.equal(response.status, 400);
});
test("system administrators can view trip reports across schools", async () => {
    const response = await request(
        "GET",
        "/api/v1/reports/trips",
        { role: "System Administrator" }
    );

    assert.equal(response.status, 200);

    const body = await response.json();
    assert.equal(body.count, 2);
    assert.deepEqual(body.trips.map(trip => trip.id), [101, 102]);
});

test("transport administrators see only trips from their assigned school", async () => {
    const response = await request(
        "GET",
        "/api/v1/reports/trips",
        { role: "Transport Administrator", schoolId: 20 }
    );

    assert.equal(response.status, 200);

    const body = await response.json();
    assert.equal(body.count, 1);
    assert.deepEqual(body.trips.map(trip => trip.id), [102]);
});