import defineRole from "./role.js";
import defineSchool from "./school.js";
import defineSchoolSetting from "./schoolSetting.js";
import defineUser from "./user.js";
import defineVehicle from "./vehicle.js";
import defineDriver from "./driver.js";
import defineStudent from "./student.js";
import defineGuardian from "./guardian.js";
import defineStudentGuardian from "./studentGuardian.js";
import defineAuthorizedAdult from "./authorizedAdult.js";
import defineEmergencyContact from "./emergencyContact.js";
import defineConsent from "./consent.js";
import defineAbsence from "./absence.js";
import definePickupPoint from "./pickupPoint.js";
import definePlan from "./plan.js";
import defineRoute from "./route.js";
import definePlanException from "./planException.js";
import defineRouteStop from "./routeStop.js";
import defineTrip from "./trip.js";
import defineSafetyCheck from "./safetyCheck.js";
import defineStopEvent from "./stopEvent.js";
import defineIncident from "./incident.js";
import defineLocationReport from "./locationReport.js";

export function initializeModels(sequelize) {
    const models = {
        Role: defineRole(sequelize),
        School: defineSchool(sequelize),
        SchoolSetting: defineSchoolSetting(sequelize),
        User: defineUser(sequelize),
        Vehicle: defineVehicle(sequelize),
        Driver: defineDriver(sequelize),
        Student: defineStudent(sequelize),
        Guardian: defineGuardian(sequelize),
        StudentGuardian: defineStudentGuardian(sequelize),
        AuthorizedAdult: defineAuthorizedAdult(sequelize),
        EmergencyContact: defineEmergencyContact(sequelize),
        Consent: defineConsent(sequelize),
        Absence: defineAbsence(sequelize),
        PickupPoint: definePickupPoint(sequelize),
        Plan: definePlan(sequelize),
        Route: defineRoute(sequelize),
        PlanException: definePlanException(sequelize),
        RouteStop: defineRouteStop(sequelize),
        Trip: defineTrip(sequelize),
        SafetyCheck: defineSafetyCheck(sequelize),
        StopEvent: defineStopEvent(sequelize),
        Incident: defineIncident(sequelize),
        LocationReport: defineLocationReport(sequelize)
    };

    const belongsTo = (child, parent, foreignKey, as) => {
        models[child].belongsTo(models[parent], { foreignKey, as });
    };

    const hasMany = (parent, child, foreignKey, as) => {
        models[parent].hasMany(models[child], { foreignKey, as });
    };

    belongsTo("SchoolSetting", "School", "school_id", "school");
    belongsTo("User", "School", "school_id", "school");
    belongsTo("User", "Role", "role_id", "role");
    belongsTo("Vehicle", "School", "school_id", "school");
    belongsTo("Driver", "User", "user_id", "user");
    belongsTo("Student", "School", "school_id", "school");
    belongsTo("Guardian", "School", "school_id", "school");

    belongsTo("StudentGuardian", "Student", "student_id", "student");
    belongsTo("StudentGuardian", "Guardian", "guardian_id", "guardian");

    belongsTo("AuthorizedAdult", "Student", "student_id", "student");
    belongsTo("EmergencyContact", "Student", "student_id", "student");

    belongsTo("Consent", "Student", "student_id", "student");
    belongsTo("Consent", "Guardian", "guardian_id", "guardian");

    belongsTo("Absence", "Student", "student_id", "student");
    belongsTo("Absence", "User", "recorded_by", "recorder");

    belongsTo("PickupPoint", "Student", "student_id", "student");

    belongsTo("Plan", "School", "school_id", "school");
    belongsTo("Route", "Plan", "plan_id", "plan");
    belongsTo("Route", "Vehicle", "vehicle_id", "vehicle");

    belongsTo("PlanException", "Plan", "plan_id", "plan");
    belongsTo("PlanException", "Student", "student_id", "student");
    belongsTo("PlanException", "User", "approved_by", "approver");

    belongsTo("RouteStop", "Route", "route_id", "route");
    belongsTo("RouteStop", "Student", "student_id", "student");

    belongsTo("Trip", "Route", "route_id", "route");
    belongsTo("Trip", "Driver", "driver_id", "driver");
    belongsTo("Trip", "Vehicle", "vehicle_id", "vehicle");

    belongsTo("SafetyCheck", "Trip", "trip_id", "trip");
    belongsTo("SafetyCheck", "User", "confirmed_by", "confirmer");

    belongsTo("StopEvent", "Trip", "trip_id", "trip");
    belongsTo("StopEvent", "Student", "student_id", "student");

    belongsTo("Incident", "Trip", "trip_id", "trip");
    belongsTo("Incident", "User", "reported_by", "reporter");
    belongsTo("Incident", "User", "resolved_by", "resolver");

    belongsTo("LocationReport", "Trip", "trip_id", "trip");
    belongsTo("LocationReport", "Student", "student_id", "student");

    hasMany("School", "SchoolSetting", "school_id", "settings");
    hasMany("School", "User", "school_id", "users");
    hasMany("School", "Vehicle", "school_id", "vehicles");
    hasMany("School", "Student", "school_id", "students");
    hasMany("School", "Guardian", "school_id", "guardians");
    hasMany("School", "Plan", "school_id", "plans");

    hasMany("Role", "User", "role_id", "users");
    hasMany("User", "Driver", "user_id", "driverProfiles");
    hasMany("Student", "StudentGuardian", "student_id", "guardianLinks");
    hasMany("Guardian", "StudentGuardian", "guardian_id", "studentLinks");

    hasMany("Student", "AuthorizedAdult", "student_id", "authorizedAdults");
    hasMany("Student", "EmergencyContact", "student_id", "emergencyContacts");
    hasMany("Student", "Consent", "student_id", "consents");
    hasMany("Student", "Absence", "student_id", "absences");
    hasMany("Student", "PickupPoint", "student_id", "pickupPoints");

    hasMany("Plan", "Route", "plan_id", "routes");
    hasMany("Plan", "PlanException", "plan_id", "exceptions");
    hasMany("Route", "RouteStop", "route_id", "stops");
    hasMany("Route", "Trip", "route_id", "trips");

    hasMany("Trip", "SafetyCheck", "trip_id", "safetyChecks");
    hasMany("Trip", "StopEvent", "trip_id", "stopEvents");
    hasMany("Trip", "Incident", "trip_id", "incidents");
    hasMany("Trip", "LocationReport", "trip_id", "locationReports");

    return models;
}
