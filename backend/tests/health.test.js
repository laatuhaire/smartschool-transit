import { test } from "node:test";
import assert from "node:assert/strict";
import app from "../src/app.js";

test("GET /api/v1/health returns healthy status", async () => {
    const server = app.listen(0);

    try {
        const address = server.address();
        const response = await fetch(`http://127.0.0.1:${address.port}/api/v1/health`);
        const data = await response.json();

        assert.equal(response.status, 200);
        assert.equal(data.success, true);
        assert.equal(data.status, "healthy");
        assert.equal(data.message, "SmartSchool Transit API is running");
    } finally {
        await new Promise((resolve, reject) => {
            server.close((error) => {
                if (error) reject(error);
                else resolve();
            });
        });
    }
});
