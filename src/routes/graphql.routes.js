import express from "express";
import { buildSchema, graphql } from "graphql";
import authenticateToken from "../middleware/authenticateToken.js";

const schema = buildSchema(`
    type Trip {
        id: Int!
        route_id: Int!
        driver_id: Int!
        vehicle_id: Int!
        trip_date: String!
        state: String!
        started_at: String
        completed_at: String
        completion_reason: String
    }
    type Plan {
        id: Int!
        school_id: Int!
        direction: String!
        status: String!
        effective_from: String!
        effective_until: String
        is_valid: Boolean!
        created_at: String!
    }
    type Query {
        trips: [Trip!]!
        trip(id: Int!): Trip
        plans: [Plan!]!
        plan(id: Int!): Plan
    }
`);

async function tripContext(models, tripId) {
    const trip = await models.Trip.findByPk(tripId);
    if (!trip) return null;
    const route = await models.Route.findByPk(trip.route_id);
    if (!route) return null;
    const plan = await models.Plan.findByPk(route.plan_id);
    return plan ? { trip, plan } : null;
}

async function canViewTrip(models, auth, context) {
    if (auth.role === "System Administrator") return true;
    if (Number(context.plan.school_id) !== Number(auth.school_id)) return false;
    if (auth.role === "Transport Administrator") return true;
    if (auth.role === "Driver") {
        const driver = await models.Driver.findOne({ where: { user_id: auth.id } });
        return Boolean(driver && Number(driver.id) === Number(context.trip.driver_id));
    }
    return false;
}

export default function createGraphqlRouter(models) {
    const router = express.Router();
    router.use((req, res, next) => { req.models = models; next(); });
    router.use(authenticateToken);

    router.post("/", async (req, res) => {
        if (typeof req.body?.query !== "string" || !req.body.query.trim()) {
            return res.status(400).json({ errors: [{ message: "A GraphQL query is required." }] });
        }

        const rootValue = {
            trips: async (args, context) => {
                const { req } = context;
                if (!["System Administrator", "Transport Administrator", "Driver"].includes(req.auth.role)) {
                    throw new Error("You are not permitted to view trips.");
                }
                let trips;
                if (req.auth.role === "Driver") {
                    const driver = await models.Driver.findOne({ where: { user_id: req.auth.id } });
                    if (!driver) return [];
                    trips = await models.Trip.findAll({ where: { driver_id: driver.id } });
                } else {
                    trips = await models.Trip.findAll();
                }
                const visible = [];
                for (const trip of trips) {
                    const contextForTrip = await tripContext(models, trip.id);
                    if (contextForTrip && await canViewTrip(models, req.auth, { ...contextForTrip, trip })) {
                        visible.push(trip);
                    }
                }
                return visible;
            },
            trip: async ({ id }, context) => {
                const { req } = context;
                const found = await tripContext(models, id);
                if (!found) return null;
                if (!(await canViewTrip(models, req.auth, found))) {
                    throw new Error("You are not permitted to view this trip.");
                }
                return found.trip;
            },
            plans: async (args, context) => {
                const { req } = context;
                if (!["System Administrator", "Transport Administrator"].includes(req.auth.role)) {
                    throw new Error("Only transport administrators can view plans.");
                }
                const where = req.auth.role === "System Administrator"
                    ? {} : { school_id: req.auth.school_id };
                return models.Plan.findAll({ where, order: [["created_at", "DESC"]] });
            },
            plan: async ({ id }, context) => {
                const { req } = context;
                if (!["System Administrator", "Transport Administrator"].includes(req.auth.role)) {
                    throw new Error("Only transport administrators can view plans.");
                }
                const plan = await models.Plan.findByPk(id);
                if (!plan) return null;
                if (req.auth.role !== "System Administrator" && Number(plan.school_id) !== Number(req.auth.school_id)) {
                    throw new Error("You are not permitted to view this plan.");
                }
                return plan;
            }
        };

        try {
            const result = await graphql({
                schema,
                source: req.body.query,
                rootValue,
                contextValue: { req },
                variableValues: req.body.variables ?? undefined
            });
            return res.status(200).json(result);
        } catch (error) {
            return res.status(400).json({ errors: [{ message: "Unable to process GraphQL query." }] });
        }
    });

    return router;
}
