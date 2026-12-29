import { test } from "node:test";
import assert from "node:assert/strict";
import request from "supertest";
import jwt from "jsonwebtoken";
import { createApp } from "../src/app.js";

process.env.JWT_SECRET = "smartschool-transit-guardian-provisioning-test-secret";

function createToken(role = "Transport Administrator", schoolId = 3) {
    return jwt.sign(
        { id: 7, role, school_id: schoolId },
        process.env.JWT_SECRET,
        { expiresIn: "15m" }
    );
}

function createProvisioningApp(options = {}) {
    const transaction = {
        finished: false,
        commit: async function () { this.finished = "commit"; },
        rollback: async function () { this.finished = "rollback"; }
    };
    const guardian = {
        id: options.guardianId ?? 21,
        school_id: options.guardianSchoolId ?? 3,
        full_name: "Hadassah Micah",
        phone: "0772235786",
        user_id: options.linkedUserId ?? null,
        update: async function (values) {
            Object.assign(this, values);
            return this;
        }
    };
    let createdUser = null;

    const models = {
        User: {
            sequelize: { transaction: async () => transaction },
            findByPk: async id => Number(id) === 7 ? {
                id: 7,
                school_id: 3,
                status: "active",
                role: { id: 2, name: "Transport Administrator" }
            } : null,
            findOne: async () => null,
            create: async values => {
                createdUser = { id: 55, ...values };
                return createdUser;
            }
        },
        Role: {
            findOne: async ({ where }) => where.name === "Parent/Guardian"
                ? { id: 4, name: "Parent/Guardian" }
                : null
        },
        Guardian: {
            findOne: async ({ where }) =>
                Number(where.id) === guardian.id &&
                Number(where.school_id) === Number(guardian.school_id) &&
                where.user_id === null
                    ? guardian
                    : null
        }
    };

    return {
        app: createApp(models),
        guardian,
        transaction,
        getCreatedUser: () => createdUser
    };
}

test("Transport Administrator can create a login for an existing unlinked guardian", async () => {
    const { app, guardian, getCreatedUser, transaction } = createProvisioningApp();

    const response = await request(app)
        .post("/api/v1/setup/users")
        .set("Authorization", `Bearer ${createToken()}`)
        .send({
            full_name: "Hadassah Micah",
            email: "had@gmail.com",
            password: "SecureInitialPassword123!",
            role: "Parent/Guardian",
            guardian_id: 21
        });

    assert.equal(response.status, 201);
    assert.equal(response.body.user.email, "had@gmail.com");
    assert.equal(response.body.user.role, "Parent/Guardian");
    assert.equal(response.body.guardian_id, 21);
    assert.equal(guardian.user_id, 55);
    assert.equal(getCreatedUser().school_id, 3);
    assert.equal(getCreatedUser().status, "active");
    assert.equal(transaction.finished, "commit");
});

test("Transport Administrator cannot create staff accounts through guardian provisioning", async () => {
    const { app, getCreatedUser, transaction } = createProvisioningApp();

    const response = await request(app)
        .post("/api/v1/setup/users")
        .set("Authorization", `Bearer ${createToken()}`)
        .send({
            full_name: "Unauthorised Driver",
            email: "driver@school.test",
            password: "SecureInitialPassword123!",
            role: "Driver",
            licence_number: "DL-123",
            licence_expiry: "2028-12-31",
            verification_status: "pending"
        });

    assert.equal(response.status, 403);
    assert.equal(getCreatedUser(), null);
    assert.equal(transaction.finished, false);
});

test("Transport Administrator cannot link a guardian record from another school", async () => {
    const { app, getCreatedUser, transaction } = createProvisioningApp({
        guardianId: 22,
        guardianSchoolId: 99
    });

    const response = await request(app)
        .post("/api/v1/setup/users")
        .set("Authorization", `Bearer ${createToken()}`)
        .send({
            full_name: "Hadassah Micah",
            email: "had@gmail.com",
            password: "SecureInitialPassword123!",
            role: "Parent/Guardian",
            guardian_id: 22
        });

    assert.equal(response.status, 404);
    assert.equal(getCreatedUser(), null);
    assert.equal(transaction.finished, "rollback");
});
