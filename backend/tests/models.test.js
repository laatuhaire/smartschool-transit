import { test } from "node:test";
import assert from "node:assert/strict";
import sequelize from "../src/config/database.js";
import { initializeModels } from "../src/db/models/index.js";

const models = initializeModels(sequelize);

test("all 23 PostgreSQL models are initialized", () => {
    assert.equal(Object.keys(models).length, 23);
});

test("models use the correct database table names", () => {
    const expectedTables = [
        "roles", "schools", "school_settings", "users",
        "vehicles", "drivers", "students", "guardians",
        "student_guardians", "authorized_adults",
        "emergency_contacts", "consents", "absences",
        "pickup_points", "plans", "routes", "plan_exceptions",
        "route_stops", "trips", "safety_checks", "stop_events",
        "incidents", "location_reports"
    ];

    const actualTables = Object.values(models).map(
        model => model.getTableName()
    );

    assert.deepEqual(actualTables.sort(), expectedTables.sort());
});

test("important foreign key fields are defined", () => {
    assert.ok(models.User.rawAttributes.school_id);
    assert.ok(models.User.rawAttributes.role_id);
    assert.ok(models.Route.rawAttributes.plan_id);
    assert.ok(models.Trip.rawAttributes.driver_id);
    assert.ok(models.Trip.rawAttributes.vehicle_id);
});
