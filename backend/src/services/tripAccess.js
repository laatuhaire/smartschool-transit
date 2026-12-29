const MANAGER_ROLES = ["Transport Administrator", "System Administrator"];
export const DRIVER_ROLE = "Driver";

export const asyncHandler = (handler) => (req, res, next) =>
    Promise.resolve(handler(req, res, next)).catch(next);

export function isManager(req) {
    return MANAGER_ROLES.includes(req.auth.role);
}

export function requireManager(req, res) {
    if (!isManager(req)) {
        res.status(403).json({ message: "You are not permitted to manage trips." });
        return false;
    }

    return true;
}

export async function getDriverProfile(models, req) {
    return models.Driver.findOne({
        where: { user_id: req.auth.id }
    });
}

export async function getTripContext(models, tripId) {
    const trip = await models.Trip.findByPk(tripId);

    if (!trip) {
        return null;
    }

    const route = await models.Route.findByPk(trip.route_id);

    if (!route) {
        return null;
    }

    const plan = await models.Plan.findByPk(route.plan_id);

    if (!plan) {
        return null;
    }

    return { trip, route, plan };
}

export async function canAccessTrip(models, req, context) {
    if (req.auth.role === "System Administrator") {
        return true;
    }

    if (req.auth.role === DRIVER_ROLE) {
        const driver = await getDriverProfile(models, req);
        return Boolean(driver && Number(driver.id) === Number(context.trip.driver_id));
    }

    return isManager(req) &&
        Number(context.plan.school_id) === Number(req.auth.school_id);
}

export function validDate(value) {
    return typeof value === "string" &&
        /^\d{4}-\d{2}-\d{2}$/.test(value) &&
        !Number.isNaN(Date.parse(`${value}T00:00:00Z`));
}

export async function writeAudit(req, action, entity, entityId) {
    const auditModel = req.auditEntryModel;

    if (!auditModel || typeof auditModel.create !== "function") {
        return;
    }

    try {
        await auditModel.create({
            actor_id: Number(req.auth.id),
            action,
            entity,
            entity_id: Number(entityId),
            time: new Date()
        });
    } catch {
        // Audit storage must not reverse a successful operational action.
    }
}
