import { useEffect, useState } from "react";

const KAMPALA_OFFSET = "+03:00";
const DEPARTURE_GRACE_MS = 15 * 60 * 1000;

export function getTripDisplayStatus(trip, now = Date.now()) {
    const state = String(trip?.state || "unknown").toLowerCase();

    if (state === "in_progress") {
        return { label: "In progress", className: "status-in_progress" };
    }
    if (state === "interrupted") {
        return { label: "Interrupted", className: "status-interrupted" };
    }
    if (state === "completed") {
        return { label: "Completed", className: "status-completed" };
    }
    if (state !== "scheduled") {
        return {
            label: state.replaceAll("_", " "),
            className: `status-${state}`
        };
    }

    const departureTime = String(trip?.scheduled_departure_time || "").slice(0, 8);
    if (!trip?.trip_date || !/^\d{2}:\d{2}(:\d{2})?$/.test(departureTime)) {
        return { label: "Upcoming", className: "status-scheduled" };
    }

    const scheduled = new Date(
        `${String(trip.trip_date).slice(0, 10)}T${departureTime}${KAMPALA_OFFSET}`
    ).getTime();

    if (!Number.isFinite(scheduled)) {
        return { label: "Upcoming", className: "status-scheduled" };
    }
    if (now < scheduled) {
        return { label: "Upcoming", className: "status-scheduled" };
    }
    if (now <= scheduled + DEPARTURE_GRACE_MS) {
        return { label: "Due to depart", className: "status-due" };
    }
    return { label: "Overdue — not started", className: "status-overdue" };
}

export function useTripDisplayStatus(trip) {
    const [now, setNow] = useState(() => Date.now());

    useEffect(() => {
        const timer = window.setInterval(() => setNow(Date.now()), 15000);
        return () => window.clearInterval(timer);
    }, []);

    return getTripDisplayStatus(trip, now);
}
