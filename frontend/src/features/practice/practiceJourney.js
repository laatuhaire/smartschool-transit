export const PRACTICE_JOURNEY_STORAGE_KEY = "sst_practice_journey_v1";
export const PRACTICE_LEG_DURATION_MS = 12000;

export function createPracticeJourney(now = Date.now()) {
    return {
        id: `practice-${now}`,
        status: "ready",
        currentStopIndex: 0,
        startedAt: null,
        elapsedMs: 0,
        stops: [
            { id: "practice-stop-1", label: "Practice pickup point A", student: "Practice Student A", outcome: null, reason: null },
            { id: "practice-stop-2", label: "Practice pickup point B", student: "Practice Student B", outcome: null, reason: null },
            { id: "practice-stop-3", label: "Practice pickup point C", student: "Practice Student C", outcome: null, reason: null }
        ],
        incidents: [],
        messages: [],
        history: []
    };
}

export function readPracticeJourney(storage = globalThis.localStorage) {
    try {
        const saved = storage?.getItem(PRACTICE_JOURNEY_STORAGE_KEY);
        if (!saved) return createPracticeJourney();
        const parsed = JSON.parse(saved);
        if (!parsed || !Array.isArray(parsed.stops) || !Array.isArray(parsed.messages) || !Array.isArray(parsed.history)) {
            return createPracticeJourney();
        }
        return parsed;
    } catch {
        return createPracticeJourney();
    }
}

export function savePracticeJourney(journey, storage = globalThis.localStorage) {
    storage?.setItem(PRACTICE_JOURNEY_STORAGE_KEY, JSON.stringify(journey));
    return journey;
}

export function practiceElapsedMs(journey, now = Date.now()) {
    if (journey.status === "in_progress" && journey.startedAt) {
        return journey.elapsedMs + Math.max(0, now - journey.startedAt);
    }
    return journey.elapsedMs || 0;
}

export function practiceProgress(journey, now = Date.now()) {
    if (journey.status === "ready") return 0;
    if (journey.status === "completed") return 100;
    return Math.min(100, Math.round(practiceElapsedMs(journey, now) / PRACTICE_LEG_DURATION_MS * 100));
}

export function practiceStopsWithCoordinates(origin = { latitude: 0, longitude: 0 }) {
    const lat = Number(origin.latitude);
    const lon = Number(origin.longitude);
    if (!Number.isFinite(lat) || !Number.isFinite(lon)) return [];
    return [
        { id: "practice-stop-1", latitude: lat + 0.0025, longitude: lon + 0.0020 },
        { id: "practice-stop-2", latitude: lat + 0.0045, longitude: lon - 0.0015 },
        { id: "practice-stop-3", latitude: lat + 0.0010, longitude: lon - 0.0040 }
    ];
}

export function practiceVehiclePosition(journey, origin, now = Date.now()) {
    const stops = practiceStopsWithCoordinates(origin);
    if (!stops.length) return null;
    if (journey.status === "ready") return { latitude: Number(origin.latitude), longitude: Number(origin.longitude) };
    const index = Math.min(journey.currentStopIndex, stops.length - 1);
    const destination = stops[index];
    const start = index === 0 ? origin : stops[index - 1];
    const progress = practiceProgress(journey, now) / 100;
    return {
        latitude: Number(start.latitude) + (destination.latitude - Number(start.latitude)) * progress,
        longitude: Number(start.longitude) + (destination.longitude - Number(start.longitude)) * progress
    };
}

export function startPracticeJourney(journey, now = Date.now()) {
    if (!["ready", "paused"].includes(journey.status)) return journey;
    return {
        ...journey,
        status: "in_progress",
        startedAt: now,
        messages: journey.status === "ready"
            ? [...journey.messages, { id: `msg-${now}`, at: now, text: "Practice journey started. Simulated location is active." }]
            : journey.messages
    };
}

export function pausePracticeJourney(journey, now = Date.now()) {
    if (journey.status !== "in_progress") return journey;
    return { ...journey, status: "paused", elapsedMs: practiceElapsedMs(journey, now), startedAt: null };
}

export function recordPracticeStop(journey, outcome, reason = "", now = Date.now()) {
    if (journey.status !== "in_progress" || practiceProgress(journey, now) < 100) return journey;
    if (!["picked_up", "absent"].includes(outcome)) return journey;
    if (outcome === "absent" && !reason.trim()) return journey;
    const stop = journey.stops[journey.currentStopIndex];
    if (!stop || stop.outcome) return journey;
    const updatedStops = journey.stops.map((item, index) => index === journey.currentStopIndex
        ? { ...item, outcome, reason: reason.trim() || null, recordedAt: now }
        : item);
    const message = outcome === "picked_up"
        ? `${stop.student} was recorded as picked up at ${stop.label}.`
        : `${stop.student} was recorded absent at ${stop.label}: ${reason.trim()}.`;
    const allAccounted = updatedStops.every(item => item.outcome);
    return {
        ...journey,
        stops: updatedStops,
        currentStopIndex: allAccounted ? journey.currentStopIndex : journey.currentStopIndex + 1,
        status: allAccounted ? "completed" : "in_progress",
        startedAt: allAccounted ? null : now,
        elapsedMs: 0,
        messages: [...journey.messages, { id: `msg-${now}`, at: now, text: message }, ...(allAccounted ? [{ id: `msg-complete-${now}`, at: now, text: "Practice journey completed. All practice students have an outcome." }] : [])],
        completedAt: allAccounted ? now : null
    };
}

export function reportPracticeIncident(journey, type, description, now = Date.now()) {
    if (journey.status !== "in_progress" || !type || !description.trim()) return journey;
    const incident = { id: `incident-${now}`, type, description: description.trim(), state: "open", reportedAt: now };
    return {
        ...journey,
        status: "interrupted",
        elapsedMs: practiceElapsedMs(journey, now),
        startedAt: null,
        incidents: [...journey.incidents, incident],
        messages: [...journey.messages, { id: `msg-${now}`, at: now, text: `Practice journey interrupted: ${type.replaceAll("_", " ")}. Transport management response is required.` }]
    };
}

export function resolvePracticeIncident(journey, incidentId, outcome, guardianMessage, now = Date.now()) {
    if (journey.status !== "interrupted" || !outcome.trim()) return journey;
    let found = false;
    const incidents = journey.incidents.map(item => {
        if (item.id !== incidentId || item.state !== "open") return item;
        found = true;
        return { ...item, state: "resolved", outcome: outcome.trim(), guardianMessage: guardianMessage.trim(), resolvedAt: now };
    });
    if (!found) return journey;
    const messages = [...journey.messages, { id: `msg-${now}`, at: now, text: `Management response: ${outcome.trim()}` }];
    if (guardianMessage.trim()) messages.push({ id: `guardian-${now}`, at: now, text: `Practice guardian update: ${guardianMessage.trim()}` });
    return { ...journey, incidents, status: "in_progress", startedAt: now, elapsedMs: 0, messages };
}

export function resetPracticeJourney(journey, now = Date.now()) {
    const hasHistory = journey.status !== "ready" || journey.messages.length > 0;
    const snapshot = hasHistory
        ? { id: journey.id, status: journey.status, stops: journey.stops, incidents: journey.incidents, messages: journey.messages, completedAt: journey.completedAt || null, resetAt: now }
        : null;
    const fresh = createPracticeJourney(now);
    return { ...fresh, history: snapshot ? [...journey.history, snapshot] : journey.history };
}
