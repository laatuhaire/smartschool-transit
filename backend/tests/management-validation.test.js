import { test } from "node:test";
import assert from "node:assert/strict";
import jwt from "jsonwebtoken";

import { createApp } from "../src/app.js";
import createManagementRouter, {
    validateVehicle,
    validateDriver,
    validateSchoolSettings,
    positiveInteger
} from "../src/routes/management.routes.js";

process.env.JWT_SECRET = "smartschool-transit-test-secret-key-2026-strong";

function createMockModels() {
    const vehicle = {
        id: 1,
        school_id: 10,
        plate_number: "UAX 123A",
        name: "School Bus",
        passenger_seats: 14,
        km_per_litre: 8.5,
        status: "active",
        update: async function (updates) {
            Object.assign(this, updates);
        }
    };

    const driver = {
        id: 1,
        user_id: 2,
        licence_number: "DL-12345",
        licence_expiry: "2027-06-30",
        verification_status: "pending",
        update: async function (updates) {
            Object.assign(this, updates);
        }
    };

    const school = {
        id: 10,
        name: "Mbarara Demo School",
        latitude: -0.6,
        longitude: 30.65,
        operating_radius_km: 10
    };

    const settings = {
        id: 1,
        school_id: 10,
        ride_limit_minutes: 30,
        planning_buffer_percent: 15,
        dwell_seconds: 60,
        earliest_pickup_time: "06:00",
        arrival_window_start: "07:00",
        arrival_window_end: "08:00",
        dismissal_time: "15:00",
        max_wait_stop_minutes: 5,
        handover_age_limit: 12,
        absence_cutoff_time: "06:30",
        update: async function (updates) {
            Object.assign(this, updates);
        }
    };

    const driverUser = {
        id: 2,
        school_id: 10,
        status: "active",
        role: {
            id: 3,
            name: "Driver"
        }
    };

    return {
        User: {
            findByPk: async (id) => {
                if (Number(id) === 1) {
                    return {
                        id: 1,
                        school_id: 10,
                        status: "active",
                        role: {
                            id: 2,
                            name: "Transport Administrator"
                        }
                    };
                }

                if (Number(id) === 2) return driverUser;

                if (Number(id) === 3) {
                    return {
                        ...driverUser,
                        id: 3,
                        school_id: 99
                    };
                }

                if (Number(id) === 4) {
                    return {
                        id: 4,
                        school_id: 99,
                        status: "active",
                        role: {
                            id: 2,
                            name: "Transport Administrator"
                        }
                    };
                }

                return null;
            },

            findAll: async () => [driverUser]
        },

        Role: {},

        School: {
            findByPk: async (id) => Number(id) === 10 ? school : null
        },

        Vehicle: {
            findAll: async () => [vehicle],
            findByPk: async (id) => Number(id) === 1 ? vehicle : null,
            create: async (data) => ({ id: 2, ...data })
        },

        Driver: {
            findAll: async () => [driver],
            findByPk: async (id) => Number(id) === 1 ? driver : null,
            findOne: async () => null,
            create: async (data) => ({ id: 2, ...data })
        },

        SchoolSetting: {
            findOne: async () => settings,
            create: async (data) => ({ id: 2, ...data })
        },

        Student: {},
        Guardian: {},
        StudentGuardian: {},
        PickupPoint: {}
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

async function makeRequest(method, path, options = {}) {
    const app = createApp(createMockModels());
    const server = app.listen(0);

    try {
        const address = server.address();
        const headers = {
            "Content-Type": "application/json",
            ...options.headers
        };

        if (options.token) {
            headers.Authorization = `Bearer ${options.token}`;
        }

        return await fetch(
            `http://127.0.0.1:${address.port}${path}`,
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

// VALIDATION TESTS

test("management router exports a router factory", () => {
    assert.equal(typeof createManagementRouter, "function");
});

test("vehicle validation allows an optional name", () => {
    assert.deepEqual(validateVehicle({
        plate_number: "UAX 123A",
        passenger_seats: 14,
        km_per_litre: 8.5,
        status: "active"
    }), []);
});

test("vehicle validation accepts a null optional name", () => {
    assert.deepEqual(validateVehicle({
        plate_number: "UAX 123A",
        name: null,
        passenger_seats: 14,
        km_per_litre: 8.5,
        status: "active"
    }), []);
});

test("vehicle validation rejects invalid passenger capacity", () => {
    const errors = validateVehicle({
        plate_number: "UAX 123A",
        passenger_seats: 0,
        km_per_litre: 8.5,
        status: "active"
    });

    assert.ok(errors.some(error => error.includes("passenger_seats")));
});

test("driver validation accepts a correctly formatted licence expiry date", () => {
    assert.deepEqual(validateDriver({
        user_id: 5,
        licence_number: "DL-12345",
        licence_expiry: "2027-06-30",
        verification_status: "pending"
    }), []);
});

test("driver validation rejects dates outside YYYY-MM-DD format", () => {
    const errors = validateDriver({
        user_id: 5,
        licence_number: "DL-12345",
        licence_expiry: "30/06/2027",
        verification_status: "pending"
    });

    assert.ok(errors.some(error => error.includes("YYYY-MM-DD")));
});

test("driver validation rejects impossible calendar dates", () => {
    const errors = validateDriver({
        user_id: 5,
        licence_number: "DL-12345",
        licence_expiry: "2027-02-30",
        verification_status: "pending"
    });

    assert.ok(errors.some(error => error.includes("YYYY-MM-DD")));
});

test("driver validation rejects invalid user IDs", () => {
    const errors = validateDriver({
        user_id: 0,
        licence_number: "DL-12345",
        licence_expiry: "2027-06-30",
        verification_status: "pending"
    });

    assert.ok(errors.some(error => error.includes("user_id")));
});

test("school settings validation accepts valid settings", () => {
    assert.deepEqual(validateSchoolSettings({
        ride_limit_minutes: 30,
        planning_buffer_percent: 15,
        dwell_seconds: 60,
        max_wait_stop_minutes: 5,
        handover_age_limit: 12,
        earliest_pickup_time: "06:00",
        arrival_window_start: "07:00",
        arrival_window_end: "08:00",
        dismissal_time: "15:00",
        absence_cutoff_time: "06:30"
    }), []);
});

test("school settings validation rejects invalid times", () => {
    const errors = validateSchoolSettings({
        earliest_pickup_time: "25:00"
    }, true);

    assert.ok(errors.some(error => error.includes("earliest_pickup_time")));
});

test("school settings validation rejects negative integer values", () => {
    const errors = validateSchoolSettings({
        ride_limit_minutes: -5
    }, true);

    assert.ok(errors.some(error => error.includes("ride_limit_minutes")));
});

test("positiveInteger accepts only positive integers", () => {
    assert.equal(positiveInteger(10), true);
    assert.equal(positiveInteger("10"), true);
    assert.equal(positiveInteger(0), false);
    assert.equal(positiveInteger(-1), false);
    assert.equal(positiveInteger("abc"), false);
    assert.equal(positiveInteger(2.5), false);
});

// VEHICLE ENDPOINT TESTS

test("GET /api/v1/vehicles requires authentication", async () => {
    const response = await makeRequest("GET", "/api/v1/vehicles");

    assert.equal(response.status, 401);
});

test("GET /api/v1/vehicles returns vehicles for the authenticated school", async () => {
    const response = await makeRequest("GET", "/api/v1/vehicles", {
        token: createToken()
    });

    const data = await response.json();

    assert.equal(response.status, 200);
    assert.equal(data.data.length, 1);
    assert.equal(data.data[0].school_id, 10);
});

test("POST /api/v1/vehicles creates a vehicle without an optional name", async () => {
    const response = await makeRequest("POST", "/api/v1/vehicles", {
        token: createToken(),
        body: {
            plate_number: "UAX 456B",
            passenger_seats: 18,
            km_per_litre: 7.5,
            status: "active"
        }
    });

    const data = await response.json();

    assert.equal(response.status, 201);
    assert.equal(data.data.school_id, 10);
    assert.equal(data.data.name, null);
});

test("POST /api/v1/vehicles rejects another school's vehicle request", async () => {
    const response = await makeRequest("POST", "/api/v1/vehicles", {
        token: createToken(),
        body: {
            school_id: 99,
            plate_number: "UAX 456B",
            passenger_seats: 18,
            km_per_litre: 7.5,
            status: "active"
        }
    });

    assert.equal(response.status, 403);
});

test("PATCH /api/v1/vehicles/:id updates a vehicle", async () => {
    const response = await makeRequest("PATCH", "/api/v1/vehicles/1", {
        token: createToken(),
        body: {
            passenger_seats: 20
        }
    });

    const data = await response.json();

    assert.equal(response.status, 200);
    assert.equal(data.data.passenger_seats, 20);
});

test("PATCH /api/v1/vehicles/:id rejects another school's vehicle", async () => {
    const response = await makeRequest("PATCH", "/api/v1/vehicles/1", {
        token: createToken({
            id: 4,
            school_id: 99
        }),
        body: {
            passenger_seats: 20
        }
    });

    assert.equal(response.status, 403);
});

// DRIVER ENDPOINT TESTS

test("GET /api/v1/drivers returns drivers for the authenticated school", async () => {
    const response = await makeRequest("GET", "/api/v1/drivers", {
        token: createToken()
    });

    const data = await response.json();

    assert.equal(response.status, 200);
    assert.equal(data.data.length, 1);
});

test("POST /api/v1/drivers creates a profile for an existing Driver account", async () => {
    const response = await makeRequest("POST", "/api/v1/drivers", {
        token: createToken(),
        body: {
            user_id: 2,
            licence_number: "DL-98765",
            licence_expiry: "2027-06-30",
            verification_status: "pending"
        }
    });

    const data = await response.json();

    assert.equal(response.status, 201);
    assert.equal(data.data.user_id, 2);
    assert.equal(data.data.licence_number, "DL-98765");
});

test("POST /api/v1/drivers rejects a user from another school", async () => {
    const response = await makeRequest("POST", "/api/v1/drivers", {
        token: createToken(),
        body: {
            user_id: 3,
            licence_number: "DL-98765",
            licence_expiry: "2027-06-30",
            verification_status: "pending"
        }
    });

    assert.equal(response.status, 403);
});

test("PATCH /api/v1/drivers/:id updates a driver profile", async () => {
    const response = await makeRequest("PATCH", "/api/v1/drivers/1", {
        token: createToken(),
        body: {
            licence_number: "DL-55555"
        }
    });

    const data = await response.json();

    assert.equal(response.status, 200);
    assert.equal(data.data.licence_number, "DL-55555");
});

// SCHOOL SETTINGS ENDPOINT TESTS

test("GET /api/v1/schools/:schoolId returns the registered school location", async () => {
    const response = await makeRequest(
        "GET",
        "/api/v1/schools/10",
        { token: createToken() }
    );

    const data = await response.json();

    assert.equal(response.status, 200);
    assert.equal(data.data.name, "Mbarara Demo School");
    assert.equal(data.data.latitude, -0.6);
    assert.equal(data.data.longitude, 30.65);
});

test("GET school details rejects access to another school", async () => {
    const response = await makeRequest(
        "GET",
        "/api/v1/schools/99",
        { token: createToken() }
    );

    assert.equal(response.status, 403);
});

test("GET /api/v1/schools/:schoolId/settings returns school settings", async () => {
    const response = await makeRequest(
        "GET",
        "/api/v1/schools/10/settings",
        { token: createToken() }
    );

    const data = await response.json();

    assert.equal(response.status, 200);
    assert.equal(data.data.school_id, 10);
});

test("GET school settings rejects access to another school", async () => {
    const response = await makeRequest(
        "GET",
        "/api/v1/schools/99/settings",
        { token: createToken() }
    );

    assert.equal(response.status, 403);
});

test("PUT school settings updates the school's settings", async () => {
    const response = await makeRequest(
        "PUT",
        "/api/v1/schools/10/settings",
        {
            token: createToken(),
            body: {
                ride_limit_minutes: 35,
                planning_buffer_percent: 20,
                dwell_seconds: 60,
                earliest_pickup_time: "06:00",
                arrival_window_start: "07:00",
                arrival_window_end: "08:00",
                dismissal_time: "15:00",
                max_wait_stop_minutes: 5,
                handover_age_limit: 12,
                absence_cutoff_time: "06:30"
            }
        }
    );

    const data = await response.json();

    assert.equal(response.status, 200);
    assert.equal(data.data.ride_limit_minutes, 35);
});

test("PATCH school settings updates an individual setting", async () => {
    const response = await makeRequest(
        "PATCH",
        "/api/v1/schools/10/settings",
        {
            token: createToken(),
            body: {
                ride_limit_minutes: 25
            }
        }
    );

    const data = await response.json();

    assert.equal(response.status, 200);
    assert.equal(data.data.ride_limit_minutes, 25);
});

test("PATCH school settings rejects updates for another school", async () => {
    const response = await makeRequest(
        "PATCH",
        "/api/v1/schools/99/settings",
        {
            token: createToken(),
            body: {
                ride_limit_minutes: 25
            }
        }
    );

    assert.equal(response.status, 403);
});

