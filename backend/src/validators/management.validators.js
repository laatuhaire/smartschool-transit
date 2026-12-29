export function positiveInteger(value) {
    const number = Number(value);
    return Number.isInteger(number) && number > 0;
}

function validTime(value) {
    return typeof value === "string" &&
        /^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/.test(value);
}

export function validateVehicle(data, partial = false) {
    const errors = [];
    const required = ["plate_number", "passenger_seats", "km_per_litre", "status"];

    if (!partial) {
        for (const field of required) {
            if (data[field] === undefined || data[field] === null || data[field] === "") {
                errors.push(`${field} is required.`);
            }
        }
    }

    if (data.plate_number !== undefined &&
        (typeof data.plate_number !== "string" || !data.plate_number.trim() ||
            data.plate_number.length > 20)) {
        errors.push("plate_number must be a non-empty string of at most 20 characters.");
    }

    if (data.name !== undefined && data.name !== null &&
        (typeof data.name !== "string" || !data.name.trim() || data.name.length > 100)) {
        errors.push("name must be a non-empty string of at most 100 characters.");
    }

    if (data.passenger_seats !== undefined &&
        (!Number.isInteger(Number(data.passenger_seats)) || Number(data.passenger_seats) < 1)) {
        errors.push("passenger_seats must be a positive integer.");
    }

    if (data.km_per_litre !== undefined &&
        (!Number.isFinite(Number(data.km_per_litre)) || Number(data.km_per_litre) <= 0)) {
        errors.push("km_per_litre must be greater than zero.");
    }

    if (data.status !== undefined &&
        (typeof data.status !== "string" || !data.status.trim() || data.status.length > 20)) {
        errors.push("status must be a non-empty string of at most 20 characters.");
    }

    return errors;
}

export function validateDriver(data, partial = false) {
    const errors = [];
    const required = ["user_id", "licence_number", "licence_expiry", "verification_status"];

    if (!partial) {
        for (const field of required) {
            if (data[field] === undefined || data[field] === null || data[field] === "") {
                errors.push(`${field} is required.`);
            }
        }
    }

    if (data.user_id !== undefined && !positiveInteger(data.user_id)) {
        errors.push("user_id must be a positive integer.");
    }

    if (data.licence_number !== undefined &&
        (typeof data.licence_number !== "string" || !data.licence_number.trim() ||
            data.licence_number.length > 50)) {
        errors.push("licence_number must be a non-empty string of at most 50 characters.");
    }

    if (data.licence_expiry !== undefined) {
        const date = data.licence_expiry;
        const validDate = typeof date === "string" &&
            /^\d{4}-\d{2}-\d{2}$/.test(date) &&
            !Number.isNaN(Date.parse(`${date}T00:00:00.000Z`)) &&
            new Date(`${date}T00:00:00.000Z`).toISOString().slice(0, 10) === date;

        if (!validDate) {
            errors.push("licence_expiry must be a valid date in YYYY-MM-DD format.");
        }
    }

    if (data.verification_status !== undefined &&
        (typeof data.verification_status !== "string" ||
            !data.verification_status.trim() || data.verification_status.length > 20)) {
        errors.push("verification_status must be a non-empty string of at most 20 characters.");
    }

    return errors;
}

export function validateSchoolSettings(data, partial = false) {
    const errors = [];
    const integerFields = [
        "ride_limit_minutes",
        "planning_buffer_percent",
        "dwell_seconds",
        "max_wait_stop_minutes",
        "handover_age_limit"
    ];
    const timeFields = [
        "earliest_pickup_time",
        "arrival_window_start",
        "arrival_window_end",
        "dismissal_time",
        "absence_cutoff_time"
    ];

    if (!partial) {
        for (const field of [...integerFields, ...timeFields]) {
            if (data[field] === undefined || data[field] === null || data[field] === "") {
                errors.push(`${field} is required.`);
            }
        }
    }

    for (const field of integerFields) {
        if (data[field] !== undefined &&
            (!Number.isInteger(Number(data[field])) || Number(data[field]) < 0)) {
            errors.push(`${field} must be a non-negative integer.`);
        }
    }

    for (const field of timeFields) {
        if (data[field] !== undefined && !validTime(data[field])) {
            errors.push(`${field} must be a valid time in HH:MM or HH:MM:SS format.`);
        }
    }

    return errors;
}
