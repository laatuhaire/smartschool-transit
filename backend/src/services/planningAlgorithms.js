export const AVERAGE_SPEED_KMH = 25;

export function distanceKm(a, b) {
    const radians = value => value * Math.PI / 180;
    const lat1 = radians(a.latitude);
    const lat2 = radians(b.latitude);
    const latDiff = radians(b.latitude - a.latitude);
    const lonDiff = radians(b.longitude - a.longitude);

    const value =
        Math.sin(latDiff / 2) ** 2 +
        Math.cos(lat1) * Math.cos(lat2) *
        Math.sin(lonDiff / 2) ** 2;

    return 6371 * 2 * Math.atan2(Math.sqrt(value), Math.sqrt(1 - value));
}

export function timeToMinutes(value) {
    const parts = String(value).split(":").map(Number);
    return (parts[0] * 60) + parts[1];
}

function minutesToTime(value) {
    const normalized = ((Math.round(value) % 1440) + 1440) % 1440;
    const hours = String(Math.floor(normalized / 60)).padStart(2, "0");
    const minutes = String(normalized % 60).padStart(2, "0");
    return `${hours}:${minutes}:00`;
}

export function travelMinutes(distance) {
    return Math.ceil((distance / AVERAGE_SPEED_KMH) * 60);
}

function bufferedTravelMinutes(distance, bufferPercent) {
    return Math.ceil(travelMinutes(distance) * (1 + (bufferPercent / 100)));
}

function routeTravelMinutes(points, bufferPercent) {
    let total = 0;

    for (let index = 1; index < points.length; index++) {
        total += bufferedTravelMinutes(
            distanceKm(points[index - 1], points[index]),
            bufferPercent
        );
    }

    return total;
}

export function validTime(value) {
    return typeof value === "string" &&
        /^(?:[01]\d|2[0-3]):[0-5]\d(?::[0-5]\d)?$/.test(value);
}

export function validCoordinates(point) {
    if (
        !point ||
        point.latitude === null ||
        point.latitude === undefined ||
        point.longitude === null ||
        point.longitude === undefined ||
        point.latitude === "" ||
        point.longitude === ""
    ) {
        return false;
    }

    const latitude = Number(point.latitude);
    const longitude = Number(point.longitude);

    return Number.isFinite(latitude) &&
        Number.isFinite(longitude) &&
        latitude >= -90 && latitude <= 90 &&
        longitude >= -180 && longitude <= 180;
}

export function orderStops(students, school, direction) {
    const remaining = [...students].sort((a, b) => a.id - b.id);
    const ordered = [];
    let current = school;

    if (direction === "AM" && remaining.length) {
        // Morning collection begins at the farthest pickup and works back
        // toward school. Student ID resolves equal-distance ties.
        let farthestIndex = 0;
        let farthestDistance = distanceKm(school, remaining[0].pickup);

        for (let index = 1; index < remaining.length; index++) {
            const distance = distanceKm(school, remaining[index].pickup);

            if (
                distance > farthestDistance ||
                (distance === farthestDistance &&
                    remaining[index].id < remaining[farthestIndex].id)
            ) {
                farthestDistance = distance;
                farthestIndex = index;
            }
        }

        const [farthest] = remaining.splice(farthestIndex, 1);
        ordered.push(farthest);
        current = farthest.pickup;
    }

    while (remaining.length) {
        let nearestIndex = 0;
        let nearestDistance = distanceKm(current, remaining[0].pickup);

        for (let index = 1; index < remaining.length; index++) {
            const distance = distanceKm(current, remaining[index].pickup);

            if (
                distance < nearestDistance ||
                (distance === nearestDistance &&
                    remaining[index].id < remaining[nearestIndex].id)
            ) {
                nearestDistance = distance;
                nearestIndex = index;
            }
        }

        const [next] = remaining.splice(nearestIndex, 1);
        ordered.push(next);
        current = next.pickup;
    }

    return ordered;
}

export function groupStudents(students, capacity, school) {
    const remaining = [...students].sort((a, b) => a.id - b.id);

    if (!remaining.length || capacity <= 0) {
        return [];
    }

    // Seed each group with the farthest remaining pickup from school.
    // Student ID is the deterministic tie-breaker for equal distances.
    let seedIndex = 0;
    let farthestDistance = distanceKm(school, remaining[0].pickup);

    for (let index = 1; index < remaining.length; index++) {
        const distance = distanceKm(school, remaining[index].pickup);

        if (
            distance > farthestDistance ||
            (distance === farthestDistance &&
                remaining[index].id < remaining[seedIndex].id)
        ) {
            farthestDistance = distance;
            seedIndex = index;
        }
    }

    const [seed] = remaining.splice(seedIndex, 1);
    const nearestFirst = remaining.sort((a, b) => {
        const distanceDifference =
            distanceKm(seed.pickup, a.pickup) -
            distanceKm(seed.pickup, b.pickup);

        return distanceDifference || (a.id - b.id);
    });

    return [seed, ...nearestFirst.slice(0, capacity - 1)];
}

export function calculateRoute(ordered, school, direction, settings, vehicle) {
    const bufferPercent = Number(settings.planning_buffer_percent);
    const points = direction === "AM"
        ? [school, ...ordered.map(item => item.pickup), school]
        : [school, ...ordered.map(item => item.pickup)];

    const totalDistance = points.slice(1).reduce(
        (total, point, index) =>
            total + distanceKm(points[index], point),
        0
    );

    const dwellMinutes = Number(settings.dwell_seconds || 0) / 60;
    const totalTravelMinutes = routeTravelMinutes(points, bufferPercent);
    const estimatedMinutes = Math.ceil(
        totalTravelMinutes + (Math.max(0, ordered.length - 1) * dwellMinutes)
    );

    const startTime = timeToMinutes(
        direction === "AM"
            ? settings.earliest_pickup_time
            : settings.dismissal_time
    );

    let elapsedMinutes = 0;
    let previous = school;

    const stops = ordered.map((student, index) => {
        const legMinutes = bufferedTravelMinutes(
            distanceKm(previous, student.pickup),
            bufferPercent
        );

        elapsedMinutes += legMinutes;
        const plannedTime = startTime + elapsedMinutes;
        let rideMinutes;

        if (direction === "AM") {
            const remainingPoints = [
                student.pickup,
                ...ordered.slice(index + 1).map(item => item.pickup),
                school
            ];

            rideMinutes = routeTravelMinutes(remainingPoints, bufferPercent) +
                Math.ceil(Math.max(0, ordered.length - index - 1) * dwellMinutes);
        } else {
            const travelledPoints = [
                school,
                ...ordered.slice(0, index + 1).map(item => item.pickup)
            ];

            rideMinutes = routeTravelMinutes(travelledPoints, bufferPercent) +
                Math.ceil(index * dwellMinutes);
        }

        previous = student.pickup;

        const result = {
            student_id: student.id,
            sequence_number: index + 1,
            latitude: student.pickup.latitude,
            longitude: student.pickup.longitude,
            planned_time: minutesToTime(plannedTime),
            planned_ride_minutes: rideMinutes
        };

        elapsedMinutes += dwellMinutes;
        return result;
    });

    let arrivalWindow = null;

    if (direction === "AM") {
        const estimatedArrivalMinutes = startTime + estimatedMinutes;
        const arrivalWindowStart = timeToMinutes(settings.arrival_window_start);
        const arrivalWindowEnd = timeToMinutes(settings.arrival_window_end);

        arrivalWindow = {
            start: settings.arrival_window_start,
            end: settings.arrival_window_end,
            estimated_school_arrival_time: minutesToTime(estimatedArrivalMinutes),
            violated: estimatedArrivalMinutes < arrivalWindowStart ||
                estimatedArrivalMinutes > arrivalWindowEnd
        };
    }

    return {
        distance_km: Number(totalDistance.toFixed(2)),
        estimated_minutes: estimatedMinutes,
        estimated_fuel_l: Number(
            (totalDistance / Number(vehicle.km_per_litre)).toFixed(2)
        ),
        arrival_window: arrivalWindow,
        stops
    };
}
