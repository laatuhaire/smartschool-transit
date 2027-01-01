import test from "node:test";
import assert from "node:assert/strict";

import { authorizeRoles } from "../src/middleware/authorizeRoles.js";
import enforceSchoolScope from "../src/middleware/enforceSchoolScope.js";

function createResponse() {
    return {
        statusCode: 200,
        body: null,
        status(code) {
            this.statusCode = code;
            return this;
        },
        json(body) {
            this.body = body;
            return this;
        }
    };
}

function runMiddleware(middleware, req) {
    const res = createResponse();
    let nextCalled = false;

    middleware(req, res, () => {
        nextCalled = true;
    });

    return { res, nextCalled, req };
}

test("authorization rejects requests without authentication", () => {
    const result = runMiddleware(
        authorizeRoles("Transport Administrator"),
        {}
    );

    assert.equal(result.res.statusCode, 401);
    assert.equal(result.nextCalled, false);
});

test("authorization allows a permitted Transport Administrator", () => {
    const result = runMiddleware(
        authorizeRoles("Transport Administrator"),
        {
            auth: {
                id: 1,
                role: "Transport Administrator",
                school_id: 3
            }
        }
    );

    assert.equal(result.res.statusCode, 200);
    assert.equal(result.nextCalled, true);
});

test("authorization rejects a Driver from an administrator-only operation", () => {
    const result = runMiddleware(
        authorizeRoles("Transport Administrator"),
        {
            auth: {
                id: 2,
                role: "Driver",
                school_id: 3
            }
        }
    );

    assert.equal(result.res.statusCode, 403);
    assert.equal(result.nextCalled, false);
});

test("school scope assigns the authenticated user's school", () => {
    const result = runMiddleware(enforceSchoolScope, {
        auth: {
            id: 2,
            role: "Transport Administrator",
            school_id: 3
        },
        params: {},
        query: {},
        body: {}
    });

    assert.equal(result.nextCalled, true);
    assert.equal(result.req.schoolId, 3);
    assert.equal(result.req.isGlobalAdmin, false);
});

test("school scope rejects requests for another school", () => {
    const result = runMiddleware(enforceSchoolScope, {
        auth: {
            id: 2,
            role: "Transport Administrator",
            school_id: 3
        },
        params: {},
        query: { school_id: 3 },
        body: {}
    });

    assert.equal(result.res.statusCode, 403);
    assert.equal(result.nextCalled, false);
});

test("school scope restricts a System Administrator to their registered school", () => {
    const result = runMiddleware(enforceSchoolScope, {
        auth: {
            id: 1,
            role: "System Administrator",
            school_id: 3
        },
        params: {},
        query: { school_id: 8 },
        body: {}
    });

    assert.equal(result.nextCalled, true);
    assert.equal(result.req.isGlobalAdmin, false);
    assert.equal(result.req.schoolId, 3);
});

test("school scope rejects accounts without an assigned school", () => {
    const result = runMiddleware(enforceSchoolScope, {
        auth: {
            id: 2,
            role: "Driver",
            school_id: null
        },
        params: {},
        query: {},
        body: {}
    });

    assert.equal(result.res.statusCode, 403);
    assert.equal(result.nextCalled, false);
});
