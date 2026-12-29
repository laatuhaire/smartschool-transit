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
        update: async function (updates, updateOptions = {}) {
            this.lastUpdateOptions = updateOptions;
            Object.assign(this, updates);
            return this;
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
    const app = createApp(models, {
        auditEntryModel: options.auditEntryModel ?? {
            create: async () => ({})
        }
    });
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

function createMockModels(options = {}) {
    const trips = options.trips ?? [];
    const safetyChecks = options.safetyChecks ?? [];
    const stopEvents = options.stopEvents ?? [];
    const incidents = options.incidents ?? [];

    const plan = record({
        id: 1,
        school_id: options.planSchoolId ?? 10,
        status: "approved",
        is_valid: true,
        effective_from: "2026-01-01",
        effective_until: "2027-12-31",
        direction: options.planDirection ?? "AM"
    });

    const route = record({
        id: 1,
        plan_id: 1,
        vehicle_id: 1,
        seats_used: 3
    });

    const driver = record({
        id: 5,
        user_id: 2,
        licence_number: "DL-12345",
        licence_expiry: "2027-12-31",
        verification_status: options.driverVerificationStatus ?? "verified"
    });

    const vehicle = record({
        id: 1,
        school_id: 10,
        status: options.vehicleStatus ?? "active",
        passenger_seats: 14,
        update: async function (updates) { Object.assign(this, updates); return this; }
    });
    const replacementDriver = record({
        id: 6,
        user_id: 3,
        licence_number: "DL-67890",
        licence_expiry: "2027-12-31",
        verification_status: "verified"
    });
    const replacementVehicle = record({
        id: 2,
        school_id: 10,
        status: "active",
        passenger_seats: options.replacementVehicleSeats ?? 14,
        update: async function (updates) { Object.assign(this, updates); return this; }
    });

    return {
        Role: {},

        User: {
            findByPk: async id => {
                const userId = Number(id);

                if (userId === 1) {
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

                if (userId === 3) {
                    return { id: 3, school_id: 10, status: "active", role: { id: 3, name: "Driver" } };
                }

                if (userId === 2) {
                    return {
                        id: 2,
                        school_id: 10,
                        status: options.driverStatus ?? "active",
                        role: {
                            id: 3,
                            name: "Driver"
                        }
                    };
                }

                return null;
            }
        },

        Driver: {
            findByPk: async id =>
                Number(id) === driver.id ? driver :
                Number(id) === replacementDriver.id ? replacementDriver : null,

            findOne: async query =>
                Number(query.where.user_id) === driver.user_id
                    ? driver
                    : null
        },

        Vehicle: {
            findByPk: async id =>
                Number(id) === vehicle.id ? vehicle :
                Number(id) === replacementVehicle.id ? replacementVehicle : null
        },

        Plan: {
            findByPk: async id =>
                Number(id) === plan.id ? plan : null
        },

        Route: {
            findByPk: async id =>
                Number(id) === route.id ? route : null
        },

        Trip: {
            create: async data => {
                const trip = record({
                    id: trips.length + 1,
                    ...data
                });
                trips.push(trip);
                return trip;
            },

            findByPk: async id =>
                trips.find(item => Number(item.id) === Number(id)) ?? null,

            findOne: async query =>
                trips.find(item =>
                    Number(item.route_id) === Number(query.where.route_id) &&
                    item.trip_date === query.where.trip_date
                ) ?? null,

            findAll: async () => trips
        },

        SafetyCheck: {
            findOne: async query =>
                safetyChecks.find(item =>
                    Number(item.trip_id) === Number(query.where.trip_id)
                ) ?? null,

            create: async data => {
                const check = record({
                    id: safetyChecks.length + 1,
                    ...data
                });
                safetyChecks.push(check);
                return check;
            }
        },

        RouteStop: {
            findOne: async query =>
                options.routeStop === false
                    ? null
                    : {
                        id: 1,
                        route_id: query.where.route_id,
                        student_id: query.where.student_id
                    },
            findAll: async () => options.routeStops ?? [{
                id: 1,
                route_id: 1,
                student_id: 1,
                sequence_number: 1
            }]
        },

        StopEvent: {
            findOne: async query =>
                stopEvents.find(item =>
                    Number(item.trip_id) === Number(query.where.trip_id) &&
                    Number(item.student_id) === Number(query.where.student_id)
                ) ?? null,

            findAll: async query =>
                stopEvents.filter(item =>
                    Number(item.trip_id) === Number(query.where.trip_id)
                ),

            create: async data => {
                const event = record({
                    id: stopEvents.length + 1,
                    ...data
                });
                stopEvents.push(event);
                return event;
            }
        },

        Incident: {
            findAll: async query =>
                incidents.filter(item =>
                    Number(item.trip_id) === Number(query.where.trip_id) &&
                    (!query.where.state || item.state === query.where.state)
                ),

            findByPk: async id =>
                incidents.find(item => Number(item.id) === Number(id)) ?? null,

            create: async data => {
                const incident = record({
                    id: incidents.length + 1,
                    ...data
                });
                incidents.push(incident);
                return incident;
            }
        }
    };
}

function createScheduledTrip() {
    return record({
        id: 1,
        route_id: 1,
        driver_id: 5,
        vehicle_id: 1,
        trip_date: "2026-12-18",
        state: "scheduled",
        started_at: null,
        completed_at: null,
        completion_reason: null
    });
}

test("successful trip creation writes an audit entry", async () => {
    const models = createMockModels();
    const auditEntries = [];

    const auditEntryModel = {
        create: async entry => {
            auditEntries.push(entry);
            return entry;
        }
    };

    const response = await makeRequest(
        models,
        "POST",
        "/api/v1/trips",
        {
            token: createToken(),
            auditEntryModel,
            body: {
                route_id: 1,
                driver_id: 5,
                vehicle_id: 1,
                trip_date: "2026-12-18"
            }
        }
    );

    assert.equal(response.status, 201);
    assert.equal(auditEntries.length, 1);
    assert.equal(auditEntries[0].actor_id, 1);
    assert.equal(auditEntries[0].action, "trip.created");
    assert.equal(auditEntries[0].entity, "Trip");
    assert.equal(auditEntries[0].entity_id, 1);
});

test("trip creation succeeds even when audit storage is unavailable", async () => {
    const models = createMockModels();

    const response = await makeRequest(
        models,
        "POST",
        "/api/v1/trips",
        {
            token: createToken(),
            auditEntryModel: {
                create: async () => {
                    throw new Error("Audit database unavailable");
                }
            },
            body: {
                route_id: 1,
                driver_id: 5,
                vehicle_id: 1,
                trip_date: "2026-12-18"
            }
        }
    );

    assert.equal(response.status, 201);
});
test("trip endpoints require authentication", async () => {
    const response = await makeRequest(
        createMockModels(),
        "GET",
        "/api/v1/trips"
    );

    assert.equal(response.status, 401);
});

test("Transport Administrator can create a trip from an approved plan", async () => {
    const models = createMockModels();

    const response = await makeRequest(
        models,
        "POST",
        "/api/v1/trips",
        {
            token: createToken(),
            body: {
                route_id: 1,
                driver_id: 5,
                vehicle_id: 1,
                trip_date: "2026-12-18"
            }
        }
    );

    const body = await response.json();

    assert.equal(response.status, 201);
    assert.equal(body.trip.state, "scheduled");
    assert.equal(body.trip.driver_id, 5);
});

test("trip creation accepts a legacy vehicle with capitalized Active status", async () => {
    const models = createMockModels({ vehicleStatus: "Active" });

    const response = await makeRequest(
        models,
        "POST",
        "/api/v1/trips",
        {
            token: createToken(),
            body: {
                route_id: 1,
                driver_id: 5,
                vehicle_id: 1,
                trip_date: "2026-12-18"
            }
        }
    );

    assert.equal(response.status, 201);
});

test("trip creation rejects an inactive driver account", async () => {
    const models = createMockModels({ driverStatus: "inactive" });

    const response = await makeRequest(
        models,
        "POST",
        "/api/v1/trips",
        {
            token: createToken(),
            body: {
                route_id: 1,
                driver_id: 5,
                vehicle_id: 1,
                trip_date: "2026-12-18"
            }
        }
    );

    const body = await response.json();

    assert.equal(response.status, 400);
    assert.equal(
        body.message,
        "The driver's user account is missing or inactive."
    );
});

test("trip creation rejects a route belonging to another school", async () => {
    const models = createMockModels({ planSchoolId: 20 });

    const response = await makeRequest(
        models,
        "POST",
        "/api/v1/trips",
        {
            token: createToken(),
            body: {
                route_id: 1,
                driver_id: 5,
                vehicle_id: 1,
                trip_date: "2026-12-18"
            }
        }
    );

    assert.equal(response.status, 403);
});

test("Driver can view an assigned trip", async () => {
    const models = createMockModels({
        trips: [createScheduledTrip()]
    });

    const response = await makeRequest(
        models,
        "GET",
        "/api/v1/trips/1",
        {
            token: createToken({
                id: 2,
                role: "Driver"
            })
        }
    );
    assert.equal(response.status, 200);
});

test("Driver cannot view a trip assigned to another driver", async () => {
    const trip = createScheduledTrip();
    trip.driver_id = 99;

    const models = createMockModels({
        trips: [trip]
    });

    const response = await makeRequest(
        models,
        "GET",
        "/api/v1/trips/1",
        {
            token: createToken({
                id: 2,
                role: "Driver"
            })
        }
    );

    assert.equal(response.status, 403);
});

test("Driver can submit a safety declaration for an assigned trip", async () => {
    const models = createMockModels({
        trips: [createScheduledTrip()]
    });

    const response = await makeRequest(
        models,
        "POST",
        "/api/v1/trips/1/safety-check",
        {
            token: createToken({
                id: 2,
                role: "Driver"
            }),
            body: {
                inspection_recorded: true
            }
        }
    );

    const body = await response.json();

    assert.equal(response.status, 201);
    assert.equal(body.safetyCheck.licence_valid, true);
    assert.equal(body.safetyCheck.inspection_recorded, true);
    assert.equal(body.safetyCheck.driver_declared_by, 2);
    assert.equal(body.safetyCheck.confirmed_by, null);
    assert.equal(body.canStartTrip, false);
});

test("Driver safety declaration accepts capitalized Verified profile status", async () => {
    const models = createMockModels({
        trips: [createScheduledTrip()],
        driverVerificationStatus: "Verified"
    });

    const response = await makeRequest(
        models,
        "POST",
        "/api/v1/trips/1/safety-check",
        {
            token: createToken({ id: 2, role: "Driver" }),
            body: { inspection_recorded: true }
        }
    );

    const body = await response.json();
    assert.equal(response.status, 201);
    assert.equal(body.safetyCheck.licence_valid, true);
});

test("Trip cannot start without a valid safety check", async () => {
    const models = createMockModels({
        trips: [createScheduledTrip()]
    });

    const response = await makeRequest(
        models,
        "PATCH",
        "/api/v1/trips/1/start",
        {
            token: createToken({
                id: 2,
                role: "Driver"
            })
        }
    );

    assert.equal(response.status, 400);
});

test("Driver can complete the trip lifecycle and record a stop event", async () => {
    const trip = createScheduledTrip();

    const models = createMockModels({
        trips: [trip],
        vehicleStatus: "Active"
    });

    const token = createToken({
        id: 2,
        role: "Driver"
    });

    const safetyResponse = await makeRequest(
        models,
        "POST",
        "/api/v1/trips/1/safety-check",
        {
            token,
            body: {
                inspection_recorded: true
            }
        }
    );

    assert.equal(safetyResponse.status, 201);

    const confirmationResponse = await makeRequest(
        models,
        "PATCH",
        "/api/v1/trips/1/safety-check/confirm",
        {
            token: createToken(),
            body: {}
        }
    );

    assert.equal(confirmationResponse.status, 200);

    const startResponse = await makeRequest(
        models,
        "PATCH",
        "/api/v1/trips/1/start",
        { token }
    );

    assert.equal(startResponse.status, 200);
    assert.equal(trip.state, "in_progress");

    const stopResponse = await makeRequest(
        models,
        "POST",
        "/api/v1/trips/1/stops",
        {
            token,
            body: {
                student_id: 1,
                status: "picked_up",
                device_time: "2026-12-18T06:30:00.000Z"
            }
        }
    );

    assert.equal(stopResponse.status, 201);

    const completeResponse = await makeRequest(
        models,
        "PATCH",
        "/api/v1/trips/1/complete",
        {
            token,
            body: {
                completion_reason: "All students safely dropped off."
            }
        }
    );

    assert.equal(completeResponse.status, 200);
    assert.equal(trip.state, "completed");
    assert.ok(trip.completed_at);
});

test("Driver cannot record a stop for a student outside the route", async () => {
    const trip = createScheduledTrip();
    trip.state = "in_progress";

    const models = createMockModels({
        trips: [trip],
        routeStop: false
    });

    const response = await makeRequest(
        models,
        "POST",
        "/api/v1/trips/1/stops",
        {
            token: createToken({
                id: 2,
                role: "Driver"
            }),
            body: {
                student_id: 999,
                status: "picked_up"
            }
        }
    );

    assert.equal(response.status, 400);
});

test("Transport Administrator can cancel a scheduled trip", async () => {
    const trip = createScheduledTrip();

    const models = createMockModels({
        trips: [trip]
    });

    const response = await makeRequest(
        models,
        "PATCH",
        "/api/v1/trips/1/cancel",
        {
            token: createToken(),
            body: {
                reason: "School transport suspended."
            }
        }
    );
    assert.equal(response.status, 200);
    assert.equal(trip.state, "cancelled");
});

test("Assigned driver can report an incident during an active trip", async () => {
    const trip = createScheduledTrip();
    trip.state = "in_progress";

    const models = createMockModels({ trips: [trip] });

    const response = await makeRequest(
        models,
        "POST",
        "/api/v1/trips/1/incidents",
        {
            token: createToken({ id: 2, role: "Driver" }),
            body: { incident_type: "vehicle_breakdown" }
        }
    );

    const body = await response.json();

    assert.equal(response.status, 201);
    assert.equal(body.incident.trip_id, 1);
    assert.equal(body.incident.incident_type, "vehicle_breakdown");
    assert.equal(body.incident.state, "open");
    assert.equal(body.incident.reported_by, 2);
    assert.equal(body.trip.state, "interrupted");
    assert.equal(trip.state, "interrupted");
    assert.ok(body.incident.reported_at);
});

test("Out-of-fuel report pauses the active trip for management action", async () => {
    const trip = createScheduledTrip();
    trip.state = "in_progress";

    const models = createMockModels({ trips: [trip] });
    const response = await makeRequest(
        models,
        "POST",
        "/api/v1/trips/1/incidents",
        {
            token: createToken({ id: 2, role: "Driver" }),
            body: {
                incident_type: "out_of_fuel",
                description: "Vehicle ran out of fuel before reaching the next stop."
            }
        }
    );

    const body = await response.json();
    assert.equal(response.status, 201);
    assert.equal(body.incident.incident_type, "out_of_fuel");
    assert.equal(body.incident.state, "open");
    assert.equal(body.trip.state, "interrupted");
    assert.equal(trip.state, "interrupted");
});

test("Driver cannot report an incident for another driver's trip", async () => {
    const trip = createScheduledTrip();
    trip.state = "in_progress";
    trip.driver_id = 99;

    const models = createMockModels({ trips: [trip] });

    const response = await makeRequest(
        models,
        "POST",
        "/api/v1/trips/1/incidents",
        {
            token: createToken({ id: 2, role: "Driver" }),
            body: { incident_type: "vehicle_breakdown" }
        }
    );

    assert.equal(response.status, 403);
});

test("Transport Administrator can view and resolve a trip incident", async () => {
    const trip = createScheduledTrip();

    const incident = record({
        id: 1,
        trip_id: 1,
        incident_type: "vehicle_breakdown",
        reported_at: new Date(),
        state: "open",
        outcome: null
    });

    const models = createMockModels({
        trips: [trip],
        incidents: [incident]
    });

    const listResponse = await makeRequest(
        models,
        "GET",
        "/api/v1/trips/1/incidents",
        { token: createToken() }
    );

    const listBody = await listResponse.json();

    assert.equal(listResponse.status, 200);
    assert.equal(listBody.incidents.length, 1);

    const updateResponse = await makeRequest(
        models,
        "PATCH",
        "/api/v1/trips/1/incidents/1",
        {
            token: createToken(),
            body: {
                state: "resolved",
                outcome: "Replacement vehicle dispatched and students transferred safely.",
                guardian_message: "A replacement minibus has been arranged. The journey will continue shortly.",
                replacement_vehicle_id: 2
            }
        }
    );

    assert.equal(updateResponse.status, 200);
    assert.equal(incident.state, "resolved");
    assert.equal(
        incident.outcome,
        "Replacement vehicle dispatched and students transferred safely."
    );
    assert.equal(incident.resolved_by, 1);
    assert.equal(incident.replacement_vehicle_id, 2);
    assert.equal(incident.guardian_message, "A replacement minibus has been arranged. The journey will continue shortly.");
    assert.equal(trip.vehicle_id, 2);
    assert.equal((await models.Vehicle.findByPk(1)).status, "maintenance");
    assert.ok(incident.resolved_at);
});

test("administrator revalidates a previously false licence flag against the current driver profile", async () => {
    const trip = createScheduledTrip();
    const safetyCheck = record({
        id: 1,
        trip_id: 1,
        driver_declared_by: 2,
        confirmed_by: null,
        confirmed_at: null,
        licence_valid: false,
        inspection_recorded: true
    });
    const models = createMockModels({
        trips: [trip],
        safetyChecks: [safetyCheck],
        driverVerificationStatus: "Verified"
    });

    const response = await makeRequest(
        models,
        "PATCH",
        "/api/v1/trips/1/safety-check/confirm",
        { token: createToken(), body: {} }
    );

    assert.equal(response.status, 200);
    assert.equal(safetyCheck.licence_valid, true);
    assert.equal(safetyCheck.confirmed_by, 1);
    assert.ok(safetyCheck.confirmed_at);
});

test("Driver cannot resolve a trip incident", async () => {
    const trip = createScheduledTrip();

    const incident = record({
        id: 1,
        trip_id: 1,
        incident_type: "vehicle_breakdown",
        reported_at: new Date(),
        state: "open",
        outcome: null
    });

    const models = createMockModels({
        trips: [trip],
        incidents: [incident]
    });

    const response = await makeRequest(
        models,
        "PATCH",
        "/api/v1/trips/1/incidents/1",
        {
            token: createToken({ id: 2, role: "Driver" }),
            body: {
                state: "resolved",
                outcome: "Fixed."
            }
        }
    );

    assert.equal(response.status, 403);
    assert.equal(incident.state, "open");
});

test("trip creation rejects a duplicate route and date", async () => {
    const existingTrip = createScheduledTrip();
    const models = createMockModels({ trips: [existingTrip] });

    const response = await makeRequest(
        models,
        "POST",
        "/api/v1/trips",
        {
            token: createToken(),
            body: {
                route_id: 1,
                driver_id: 5,
                vehicle_id: 1,
                trip_date: "2026-12-18"
            }
        }
    );

    const body = await response.json();

    assert.equal(response.status, 409);
    assert.equal(body.existing_trip_id, existingTrip.id);
});


test("a scheduled trip can start after its planned date has passed when safety is confirmed", async () => {
    const trip = createScheduledTrip();
    trip.trip_date = "2026-12-18";
    const safetyCheck = record({
        id: 1,
        trip_id: 1,
        driver_declared_by: 2,
        confirmed_by: 1,
        confirmed_at: new Date(),
        licence_valid: true,
        inspection_recorded: true
    });
    const models = createMockModels({ trips: [trip], safetyChecks: [safetyCheck] });

    const response = await makeRequest(
        models,
        "PATCH",
        "/api/v1/trips/1/start",
        { token: createToken({ id: 2, role: "Driver" }) }
    );

    assert.equal(response.status, 200);
    assert.equal(trip.state, "in_progress");
    assert.ok(trip.started_at);
});

test("trip list exposes the first planned route stop as its scheduled departure time", async () => {
    const trip = createScheduledTrip();
    const models = createMockModels({
        trips: [trip],
        routeStops: [{
            id: 1,
            route_id: 1,
            student_id: 1,
            sequence_number: 1,
            planned_time: "18:45:00"
        }]
    });

    const response = await makeRequest(
        models,
        "GET",
        "/api/v1/trips",
        { token: createToken() }
    );
    const body = await response.json();

    assert.equal(response.status, 200);
    assert.equal(body.trips[0].scheduled_departure_time, "18:45:00");
});

test("administrator confirmation is required before a driver can start", async () => {
    const trip = createScheduledTrip();
    const models = createMockModels({ trips: [trip] });
    const driverToken = createToken({ id: 2, role: "Driver" });

    await makeRequest(models, "POST", "/api/v1/trips/1/safety-check", {
        token: driverToken,
        body: { inspection_recorded: true }
    });

    const startResponse = await makeRequest(
        models,
        "PATCH",
        "/api/v1/trips/1/start",
        { token: driverToken }
    );

    assert.equal(startResponse.status, 400);
});

test("administrator cannot confirm an incomplete inspection", async () => {
    const trip = createScheduledTrip();
    const safetyCheck = record({
        id: 1,
        trip_id: 1,
        driver_declared_by: 2,
        confirmed_by: null,
        confirmed_at: null,
        licence_valid: true,
        inspection_recorded: false
    });
    const models = createMockModels({
        trips: [trip],
        safetyChecks: [safetyCheck]
    });

    const response = await makeRequest(
        models,
        "PATCH",
        "/api/v1/trips/1/safety-check/confirm",
        { token: createToken(), body: {} }
    );

    assert.equal(response.status, 409);
    assert.equal(safetyCheck.confirmed_by, null);
});

test("trip start rejects an inactive assigned vehicle", async () => {
    const trip = createScheduledTrip();
    const safetyCheck = record({
        id: 1,
        trip_id: 1,
        driver_declared_by: 2,
        confirmed_by: 1,
        confirmed_at: new Date(),
        licence_valid: true,
        inspection_recorded: true
    });
    const models = createMockModels({
        trips: [trip],
        safetyChecks: [safetyCheck],
        vehicleStatus: "inactive"
    });

    const response = await makeRequest(
        models,
        "PATCH",
        "/api/v1/trips/1/start",
        { token: createToken({ id: 2, role: "Driver" }) }
    );

    assert.equal(response.status, 400);
    assert.equal(trip.state, "scheduled");
});

test("PM trips accept drop-off events and reject pickup events", async () => {
    const trip = createScheduledTrip();
    trip.state = "in_progress";
    const models = createMockModels({ trips: [trip], planDirection: "PM" });
    const token = createToken({ id: 2, role: "Driver" });

    const pickupResponse = await makeRequest(
        models,
        "POST",
        "/api/v1/trips/1/stops",
        { token, body: { student_id: 1, status: "picked_up" } }
    );
    assert.equal(pickupResponse.status, 400);

    const dropoffResponse = await makeRequest(
        models,
        "POST",
        "/api/v1/trips/1/stops",
        { token, body: { student_id: 1, status: "dropped_off" } }
    );
    assert.equal(dropoffResponse.status, 201);
});

test("trip completion rejects students who have not been accounted for", async () => {
    const trip = createScheduledTrip();
    trip.state = "in_progress";
    const models = createMockModels({
        trips: [trip],
        routeStops: [
            { id: 1, route_id: 1, student_id: 1 },
            { id: 2, route_id: 1, student_id: 2 }
        ],
        stopEvents: [
            { id: 1, trip_id: 1, student_id: 1, status: "picked_up" }
        ]
    });

    const response = await makeRequest(
        models,
        "PATCH",
        "/api/v1/trips/1/complete",
        {
            token: createToken({ id: 2, role: "Driver" }),
            body: {}
        }
    );

    const body = await response.json();
    assert.equal(response.status, 409);
    assert.deepEqual(body.unaccounted_student_ids, [2]);
    assert.equal(trip.state, "in_progress");
});

test("an in-progress trip cannot be cancelled", async () => {
    const trip = createScheduledTrip();
    trip.state = "in_progress";
    const models = createMockModels({ trips: [trip] });

    const response = await makeRequest(
        models,
        "PATCH",
        "/api/v1/trips/1/cancel",
        { token: createToken(), body: { reason: "Attempted cancellation." } }
    );

    assert.equal(response.status, 400);
    assert.equal(trip.state, "in_progress");
});


test("an open incident blocks trip completion until a manager records its outcome", async () => {
    const trip = createScheduledTrip();
    trip.state = "in_progress";
    const incident = record({
        id: 7,
        trip_id: 1,
        incident_type: "vehicle_breakdown",
        reported_by: 2,
        reported_at: new Date(),
        state: "open",
        outcome: null,
        resolved_by: null,
        resolved_at: null
    });
    const models = createMockModels({
        trips: [trip],
        incidents: [incident],
        stopEvents: [
            { id: 1, trip_id: 1, student_id: 1, status: "picked_up" }
        ]
    });

    const response = await makeRequest(
        models,
        "PATCH",
        "/api/v1/trips/1/complete",
        { token: createToken({ id: 2, role: "Driver" }), body: {} }
    );

    const body = await response.json();
    assert.equal(response.status, 409);
    assert.deepEqual(body.open_incident_ids, [7]);
    assert.equal(trip.state, "in_progress");
});


test("assigned driver trip details include route stops, direction and incident history", async () => {
    const trip = createScheduledTrip();
    const incident = record({
        id: 4,
        trip_id: 1,
        incident_type: "vehicle_breakdown",
        state: "open",
        outcome: null
    });
    const models = createMockModels({
        trips: [trip],
        incidents: [incident],
        routeStops: [
            { id: 11, route_id: 1, student_id: 23, sequence_number: 1 },
            { id: 12, route_id: 1, student_id: 24, sequence_number: 2 }
        ]
    });

    const response = await makeRequest(
        models,
        "GET",
        "/api/v1/trips/1",
        { token: createToken({ id: 2, role: "Driver" }) }
    );
    const body = await response.json();

    assert.equal(response.status, 200);
    assert.equal(body.direction, "AM");
    assert.deepEqual(
        body.routeStops.map(stop => Number(stop.student_id)),
        [23, 24]
    );
    assert.equal(body.incidents.length, 1);
    assert.equal(body.incidents[0].id, 4);
});


test("traffic delay reports retain a manual estimate without pausing the trip", async () => {
    const trip = createScheduledTrip();
    trip.state = "in_progress";
    const models = createMockModels({ trips: [trip] });

    const response = await makeRequest(models, "POST", "/api/v1/trips/1/incidents", {
        token: createToken({ id: 2, role: "Driver" }),
        body: {
            incident_type: "traffic_delay",
            description: "Heavy traffic near the town centre.",
            estimated_delay_minutes: 18
        }
    });
    const body = await response.json();

    assert.equal(response.status, 201);
    assert.equal(body.incident.description, "Heavy traffic near the town centre.");
    assert.equal(body.incident.estimated_delay_minutes, 18);
    assert.equal(trip.state, "in_progress");
});

test("driver emergency resolution requires and assigns a verified replacement driver", async () => {
    const trip = createScheduledTrip();
    trip.state = "interrupted";
    const incident = record({
        id: 9,
        trip_id: 1,
        incident_type: "driver_emergency",
        reported_at: new Date(),
        state: "open",
        outcome: null
    });
    const models = createMockModels({ trips: [trip], incidents: [incident] });

    const response = await makeRequest(models, "PATCH", "/api/v1/trips/1/incidents/9", {
        token: createToken(),
        body: {
            state: "resolved",
            outcome: "Verified relief driver took over the route.",
            guardian_message: "A verified replacement driver has taken over. The journey is continuing.",
            replacement_driver_id: 6
        }
    });

    assert.equal(response.status, 200);
    assert.equal(trip.driver_id, 6);
    assert.equal(trip.state, "in_progress");
    assert.equal(incident.replacement_driver_id, 6);
});

test("replacement vehicle capacity is checked before a breakdown can be resolved", async () => {
    const trip = createScheduledTrip();
    trip.state = "interrupted";
    const incident = record({
        id: 10,
        trip_id: 1,
        incident_type: "vehicle_breakdown",
        reported_at: new Date(),
        state: "open",
        outcome: null
    });
    const models = createMockModels({
        trips: [trip],
        incidents: [incident],
        replacementVehicleSeats: 2
    });

    const response = await makeRequest(models, "PATCH", "/api/v1/trips/1/incidents/10", {
        token: createToken(),
        body: {
            state: "resolved",
            outcome: "Attempted replacement assignment.",
            replacement_vehicle_id: 2
        }
    });

    assert.equal(response.status, 400);
    assert.equal(trip.vehicle_id, 1);
    assert.equal(incident.state, "open");
});

test("Transport Administrator can record a pickup outcome for a trip in their school", async () => {
    const trip = createScheduledTrip();
    trip.state = "in_progress";
    const models = createMockModels({ trips: [trip] });

    const response = await makeRequest(
        models,
        "POST",
        "/api/v1/trips/1/stops",
        {
            token: createToken({ id: 1, role: "Transport Administrator", school_id: 10 }),
            body: {
                student_id: 1,
                status: "picked_up",
                device_time: "2026-12-30T06:30:00.000Z"
            }
        }
    );

    const body = await response.json();
    assert.equal(response.status, 201);
    assert.equal(body.stopEvent.status, "picked_up");
    assert.equal(Number(body.stopEvent.student_id), 1);
});

test("Transport Administrator cannot record a stop outcome for another school's trip", async () => {
    const trip = createScheduledTrip();
    trip.state = "in_progress";
    const models = createMockModels({
        trips: [trip],
        planSchoolId: 99
    });

    const response = await makeRequest(
        models,
        "POST",
        "/api/v1/trips/1/stops",
        {
            token: createToken({ id: 1, role: "Transport Administrator", school_id: 10 }),
            body: {
                student_id: 1,
                status: "picked_up"
            }
        }
    );

    assert.equal(response.status, 403);
});
