import { test } from "node:test";
import assert from "node:assert/strict";
import { getMongoUri } from "../src/config/mongo.js";

test("development uses the local MongoDB URI", () => {
    const uri = getMongoUri({
        NODE_ENV: "development",
        MONGODB_URI: "mongodb://localhost:27018/smartschool_transit",
        MONGODB_ATLAS_URI: "mongodb+srv://production.example"
    });

    assert.equal(
        uri,
        "mongodb://localhost:27018/smartschool_transit"
    );
});

test("test environment uses the configured test MongoDB URI", () => {
    const uri = getMongoUri({
        NODE_ENV: "test",
        MONGODB_URI: "mongodb://localhost:27018/smartschool_transit_test"
    });

    assert.equal(
        uri,
        "mongodb://localhost:27018/smartschool_transit_test"
    );
});

test("production uses MongoDB Atlas", () => {
    const uri = getMongoUri({
        NODE_ENV: "production",
        MONGODB_ATLAS_URI: "mongodb+srv://production.example/smartschool_transit"
    });

    assert.equal(
        uri,
        "mongodb+srv://production.example/smartschool_transit"
    );
});

test("production fails when the Atlas URI is missing", () => {
    assert.throws(
        () => getMongoUri({ NODE_ENV: "production" }),
        /MONGODB_ATLAS_URI must be configured in production/
    );
});

test("development fails when the local MongoDB URI is missing", () => {
    assert.throws(
        () => getMongoUri({ NODE_ENV: "development" }),
        /MONGODB_URI must be configured in development/
    );
});

test("unsupported environments are rejected", () => {
    assert.throws(
        () => getMongoUri({ NODE_ENV: "staging" }),
        /NODE_ENV must be set to development, test, or production/
    );
});
