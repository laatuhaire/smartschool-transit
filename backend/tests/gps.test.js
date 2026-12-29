import { test } from "node:test";
import assert from "node:assert/strict";
import jwt from "jsonwebtoken";
import { createApp } from "../src/app.js";

process.env.JWT_SECRET = "smartschool-transit-test-secret-key-2026-strong";

function createToken(id = 2, role = "Driver", schoolId = 10) {
    return jwt.sign(
        { id, role, school_id: schoolId },
        process.env.JWT_SECRET,
        { expiresIn: "1h" }
    );
}

function createLocationStore() {
    const locations = [];

    return {
        locations,

        model: {
            create: async data => {
                const saved = {
                    ...data,
                    _id: String(locations.length + 1),
                    toObject() {
                        return { ...this };
                    }
                };

                locations.push(saved);
                return saved;
            },

            findOne: query => ({
                sort: async () => locations
                    .filter(item =>
                        Number(item.trip_id) === Number(query.trip_id)
                    )
                    .sort((a, b) =>
                        new Date(b.received_at) - new Date(a.received_at)
                    )[0] ?? null
            })
        }
    };
}

function createModels(options = {}) {
    const trip = {
        id: 9,
        route_id: 3,
        driver_id: options.tripDriverId ?? 5,
        state: options.tripState ?? "in_progress"
    };

    const route = { id: 3, plan_id: 4 };
    const plan = { id: 4, school_id: options.planSchoolId ?? 10 };

    return {
        Role: {},

        User: {
            findByPk: async id => {
                const users = {
                    1: {
                        id: 1,
                        school_id: 10,
                        status: "active",
                        role: { id: 2, name: "Transport Administrator" }
                    },
                    2: {
                        id: 2,
                        school_id: 10,
                        status: "active",
                        role: { id: 3, name: "Driver" }
                    },
                    3: {
                        id: 3,
                        school_id: 20,
                        status: "active",
                        role: { id: 1, name: "System Administrator" }
                    }
                };

                return users[Number(id)] ?? null;
            }
        },

        Driver: {
            findOne: async query =>
                Number(query.where.user_id) === 2
                    ? { id: 5, user_id: 2 }
                    : null
        },

        Trip: {
            findByPk: async id =>
                Number(id) === 9 ? trip : null
        },

        Route: {
            findByPk: async id =>
                Number(id) === 3 ? route : null
        },

        Plan: {
            findByPk: async id =>
                Number(id) === 4 ? plan : null
        }
    };
}

async function request(models, store, method, path, options = {}) {
    const app = createApp(models, {
        locationPointModel: store.model
    });

    const server = app.listen(0);

    try {
        const headers = {
            "Content-Type": "application/json"
        };

        if (options.token) {
            headers.Authorization = `Bearer ${options.token}`;
        }

        return await fetch(
            `http://127.0.0.1:${server.address().port}${path}`,
            {
                method,
                headers,
                body: options.body
                    ? JSON.stringify(options.body)
                    : undefined
            }
        );
    } finally {
        await new Promise((resolve, reject) => {
            server.close(error => error ? reject(error) : resolve());
        });
    }
}

const validLocation = {
    latitude: 0.3476,
    longitude: 32.5825,
    accuracy_m: 8,
    speed: 4.5,
    device_time: "2026-12-21T16:00:00.000Z"
};

test("GPS upload accepts a valid location from the assigned active driver", async () => {
    const store = createLocationStore();
    const response = await request(
        createModels(),
        store,
        "POST",
        "/api/v1/trips/9/location",
        {
            token: createToken(),
            body: validLocation
        }
    );

    const result = await response.json();

    assert.equal(response.status, 201);
    assert.equal(store.locations.length, 1);
    assert.equal(result.location.latitude, validLocation.latitude);
    assert.equal(result.location.longitude, validLocation.longitude);
    assert.ok(result.location.received_at);
});

test("GPS upload rejects unauthenticated requests", async () => {
    const store = createLocationStore();
    const response = await request(
        createModels(),
        store,
        "POST",
        "/api/v1/trips/9/location",
        { body: validLocation }
    );

    assert.equal(response.status, 401);
    assert.equal(store.locations.length, 0);
});

test("GPS upload rejects non-driver accounts", async () => {
    const store = createLocationStore();
    const response = await request(
        createModels(),
        store,
        "POST",
        "/api/v1/trips/9/location",
        {
            token: createToken(1, "Transport Administrator", 10),
            body: validLocation
        }
    );

    assert.equal(response.status, 403);
    assert.equal(store.locations.length, 0);
});

test("GPS upload rejects a driver who is not assigned to the trip", async () => {
    const store = createLocationStore();
    const response = await request(
        createModels({ tripDriverId: 99 }),
        store,
        "POST",
        "/api/v1/trips/9/location",
        {
            token: createToken(),
            body: validLocation
        }
    );

    assert.equal(response.status, 403);
    assert.equal(store.locations.length, 0);
});

test("GPS upload rejects trips that are not in progress", async () => {
    const store = createLocationStore();
    const response = await request(
        createModels({ tripState: "scheduled" }),
        store,
        "POST",
        "/api/v1/trips/9/location",
        {
            token: createToken(),
            body: validLocation
        }
    );

    assert.equal(response.status, 409);
    assert.equal(store.locations.length, 0);
});

test("GPS upload rejects invalid coordinates", async () => {
    const store = createLocationStore();
    const response = await request(
        createModels(),
        store,
        "POST",
        "/api/v1/trips/9/location",
        {
            token: createToken(),
            body: { ...validLocation, latitude: 200 }
        }
    );

    assert.equal(response.status, 400);
    assert.equal(store.locations.length, 0);
});

test("GPS upload rejects a driver whose school does not own the trip", async () => {
    const store = createLocationStore();
    const response = await request(
        createModels({ planSchoolId: 20 }),
        store,
        "POST",
        "/api/v1/trips/9/location",
        {
            token: createToken(),
            body: validLocation
        }
    );

    assert.equal(response.status, 403);
    assert.equal(store.locations.length, 0);
});

test("same-school transport administrators can view the latest GPS location", async () => {
    const store = createLocationStore();

    await store.model.create({
        trip_id: 9,
        ...validLocation,
        received_at: new Date()
    });

    const response = await request(
        createModels(),
        store,
        "GET",
        "/api/v1/trips/9/location",
        {
            token: createToken(1, "Transport Administrator", 10)
        }
    );

    const result = await response.json();

    assert.equal(response.status, 200);
    assert.equal(result.trip_id, 9);
    assert.equal(result.location.latitude, validLocation.latitude);
    assert.equal(result.is_stale, false);
});

test("transport administrators cannot view another school's GPS location", async () => {
    const store = createLocationStore();
    const response = await request(
        createModels({ planSchoolId: 20 }),
        store,
        "GET",
        "/api/v1/trips/9/location",
        {
            token: createToken(1, "Transport Administrator", 10)
        }
    );

    assert.equal(response.status, 403);
});

test("GPS viewing reports when no location has been received", async () => {
    const store = createLocationStore();
    const response = await request(
        createModels(),
        store,
        "GET",
        "/api/v1/trips/9/location",
        {
            token: createToken(1, "Transport Administrator", 10)
        }
    );

    const result = await response.json();

    assert.equal(response.status, 200);
    assert.equal(result.location, null);
    assert.equal(result.is_stale, true);
});
