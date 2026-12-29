import { test } from "node:test";
import assert from "node:assert/strict";
import jwt from "jsonwebtoken";
import { createApp } from "../src/app.js";

process.env.JWT_SECRET = "smartschool-transit-test-secret-key-2026-strong";

function createMockModels({ guardians = [] } = {}) {
    const student = {
        id: 1,
        school_id: 10,
        full_name: "Test Student",
        class_name: "Primary 5",
        age_group: "10-12",
        ride_limit_minutes: 30,
        status: "active",
        update: async function (updates) {
            Object.assign(this, updates);
        }
    };

    const guardian = {
        id: 2,
        school_id: 10,
        full_name: "Test Guardian",
        phone: "0700000000"
    };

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

        Student: {
            findAndCountAll: async () => ({
                count: 1,
                rows: [student]
            }),
            findByPk: async (id) => Number(id) === 1 ? student : null,
            create: async (data) => ({ id: 3, ...data })
        },

        Guardian: {
            findByPk: async (id) => Number(id) === 2 ? guardian : null,
            findAll: async ({ where } = {}) => guardians.filter(record =>
                Number(record.school_id) === Number(where?.school_id) &&
                record.phone === where?.phone
            ),
            create: async (data) => ({ id: 2, ...data })
        },

        StudentGuardian: {
            findOne: async () => null,
            findAll: async () => [],
            create: async (data) => ({ id: 1, ...data })
        },

        PickupPoint: {
            findAll: async () => [],
            findByPk: async () => null,
            create: async (data) => ({ id: 1, ...data })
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

async function makeRequest(method, path, options = {}) {
    const app = createApp(options.models || createMockModels());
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

test("student management requires authentication", async () => {
    const response = await makeRequest("GET", "/api/v1/students");

    assert.equal(response.status, 401);
});

test("GET /api/v1/students returns students for the authenticated school", async () => {
    const response = await makeRequest(
        "GET",
        "/api/v1/students",
        { token: createToken() }
    );

    const data = await response.json();

    assert.equal(response.status, 200);
    assert.equal(data.success, true);
    assert.equal(data.data.length, 1);
});

test("POST /api/v1/students creates a student", async () => {
    const response = await makeRequest(
        "POST",
        "/api/v1/students",
        {
            token: createToken(),
            body: {
                full_name: "New Student",
                class_name: "Primary 4",
                age_group: "8-10",
                ride_limit_minutes: 30,
                status: "active"
            }
        }
    );

    const data = await response.json();

    assert.equal(response.status, 201);
    assert.equal(data.success, true);
    assert.equal(data.data.full_name, "New Student");
    assert.equal(data.data.school_id, 10);
});

test("student creation rejects a request for another school", async () => {
    const response = await makeRequest(
        "POST",
        "/api/v1/students",
        {
            token: createToken(),
            body: {
                school_id: 99,
                full_name: "Other School Student",
                class_name: "Primary 4",
                age_group: "8-10",
                ride_limit_minutes: 30,
                status: "active"
            }
        }
    );

    assert.equal(response.status, 403);
});

test("GET /api/v1/students/:studentId/guardians uses the configured guardian association alias", async () => {
    const models = createMockModels();
    models.StudentGuardian.findAll = async (options) => {
        assert.equal(options.include[0].as, "guardian");
        return [{
            student_id: 1,
            guardian_id: 2,
            relationship: "Parent",
            is_primary: true,
            guardian: {
                id: 2,
                full_name: "Test Guardian",
                phone: "0700000000"
            }
        }];
    };

    const response = await makeRequest(
        "GET",
        "/api/v1/students/1/guardians",
        { token: createToken(), models }
    );
    const data = await response.json();

    assert.equal(response.status, 200);
    assert.equal(data.success, true);
    assert.equal(data.data[0].guardian.full_name, "Test Guardian");
});

test("POST /api/v1/students/:studentId/guardians links a guardian", async () => {
    const response = await makeRequest(
        "POST",
        "/api/v1/students/1/guardians",
        {
            token: createToken(),
            body: {
                full_name: "Test Guardian",
                phone: "0700000000",
                relationship: "Parent",
                is_primary: true
            }
        }
    );

    const data = await response.json();

    assert.equal(response.status, 201);
    assert.equal(data.success, true);
    assert.equal(data.data.guardian.full_name, "Test Guardian");
});

test("guardian linking reuses an existing matching guardian record", async () => {
    const existingGuardian = {
        id: 27,
        school_id: 10,
        full_name: "Test Guardian",
        phone: "0700000000"
    };
    const models = createMockModels({ guardians: [existingGuardian] });
    const response = await makeRequest(
        "POST",
        "/api/v1/students/1/guardians",
        {
            token: createToken(),
            models,
            body: {
                full_name: "Test Guardian",
                phone: "0700000000",
                relationship: "Parent",
                is_primary: true
            }
        }
    );

    const data = await response.json();

    assert.equal(response.status, 201);
    assert.equal(data.success, true);
    assert.equal(data.data.guardian.id, 27);
    assert.match(data.message, /Test Guardian was linked to Test Student/);
});

test("pickup-point creation rejects invalid coordinates", async () => {
    const response = await makeRequest(
        "POST",
        "/api/v1/students/1/pickup-points",
        {
            token: createToken(),
            body: {
                label: "Home",
                latitude: 120,
                longitude: 32
            }
        }
    );

    assert.equal(response.status, 400);
});

test("pickup-point creation accepts valid coordinates", async () => {
    const response = await makeRequest(
        "POST",
        "/api/v1/students/1/pickup-points",
        {
            token: createToken(),
            body: {
                label: "Home",
                latitude: 0.3476,
                longitude: 32.5825
            }
        }
    );

    const data = await response.json();

    assert.equal(response.status, 201);
    assert.equal(data.success, true);
    assert.equal(data.data.label, "Home");
});
