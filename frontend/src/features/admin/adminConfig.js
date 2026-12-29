export const settingFields = [
    { name: "ride_limit_minutes", label: "Preferred journey-time target (minutes)", type: "number" },
    { name: "planning_buffer_percent", label: "Route planning buffer (%)", type: "number" },
    { name: "dwell_seconds", label: "Stop dwell time (seconds)", type: "number" },
    { name: "earliest_pickup_time", label: "Earliest pickup time", type: "time" },
    { name: "arrival_window_start", label: "Arrival window starts", type: "time" },
    { name: "arrival_window_end", label: "Arrival window ends", type: "time" },
    { name: "dismissal_time", label: "School dismissal time", type: "time" },
    { name: "max_wait_stop_minutes", label: "Maximum waiting time at a stop (minutes)", type: "number" },
    { name: "handover_age_limit", label: "Age limit for independent handover", type: "number" },
    { name: "absence_cutoff_time", label: "Absence reporting cutoff time", type: "time" },
];

export const vehicleFields = [
    { name: "plate_number", label: "Registration number", required: true },
    { name: "name", label: "Vehicle name (optional)" },
    { name: "passenger_seats", label: "Passenger seats", type: "number", required: true },
    { name: "km_per_litre", label: "Kilometres per litre", type: "number", step: "0.01", required: true },
    { name: "status", label: "Vehicle status", required: true },
];

export const driverFields = [
    { name: "licence_number", label: "Driving licence number", required: true },
    { name: "licence_expiry", label: "Licence expiry date", type: "date", required: true },
    { name: "verification_status", label: "Verification status", required: true },
];

export function emptySettings() {
    return Object.fromEntries(settingFields.map((field) => [field.name, ""]));
}

export function emptyVehicle() {
    return Object.fromEntries(vehicleFields.map((field) => [field.name, ""]));
}

export function emptyStudent() {
    return {
        full_name: "",
        class_name: "",
        age_group: "",
        ride_limit_minutes: "",
        status: "active",
    };
}

export function emptyGuardian() {
    return {
        full_name: "",
        phone: "",
        relationship: "",
        is_primary: false,
    };
}

export function emptyGuardianAccount() {
    return {
        guardian_id: "",
        email: "",
        password: "",
    };
}

export function emptyPickupPoint() {
    return {
        label: "",
        latitude: "",
        longitude: "",
        is_active: true,
    };
}

export function emptyStaff() {
    return {
        full_name: "",
        email: "",
        password: "",
        role: "Driver",
        licence_number: "",
        licence_expiry: "",
        verification_status: "",
    };
}

export function formatDate(value) {
    if (!value) return "—";
    return String(value).slice(0, 10);
}
