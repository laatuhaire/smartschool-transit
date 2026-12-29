import test from "node:test";
import assert from "node:assert/strict";
import {
    createPracticeJourney,
    pausePracticeJourney,
    practiceProgress,
    practiceVehiclePosition,
    recordPracticeStop,
    reportPracticeIncident,
    resetPracticeJourney,
    resolvePracticeIncident,
    startPracticeJourney
} from "../src/features/practice/practiceJourney.js";

test("practice journey starts, pauses and resumes without affecting real trip data", () => {
    const ready = createPracticeJourney(1000);
    const started = startPracticeJourney(ready, 2000);
    assert.equal(started.status, "in_progress");
    assert.equal(practiceProgress(started, 8000), 50);

    const paused = pausePracticeJourney(started, 8000);
    assert.equal(paused.status, "paused");
    assert.equal(practiceProgress(paused, 20000), 50);

    const resumed = startPracticeJourney(paused, 30000);
    assert.equal(resumed.status, "in_progress");
    assert.equal(practiceProgress(resumed, 36000), 100);
});

test("practice student outcome cannot be recorded before arrival or without an absence reason", () => {
    const started = startPracticeJourney(createPracticeJourney(1000), 1000);
    assert.equal(recordPracticeStop(started, "picked_up", "", 5000), started);
    assert.equal(recordPracticeStop(started, "absent", "", 13000), started);
    const recorded = recordPracticeStop(started, "absent", "Student not present", 13000);
    assert.equal(recorded.stops[0].outcome, "absent");
    assert.equal(recorded.stops[0].reason, "Student not present");
    assert.equal(recorded.currentStopIndex, 1);
});

test("practice disruption interrupts journey and management resolution publishes guardian update", () => {
    const started = startPracticeJourney(createPracticeJourney(1000), 1000);
    const interrupted = reportPracticeIncident(started, "vehicle_breakdown", "Practice vehicle stopped", 3000);
    assert.equal(interrupted.status, "interrupted");
    assert.equal(interrupted.incidents[0].state, "open");

    const resolved = resolvePracticeIncident(
        interrupted,
        interrupted.incidents[0].id,
        "Replacement practice vehicle arranged",
        "The practice journey has resumed with a replacement vehicle.",
        4000
    );
    assert.equal(resolved.status, "in_progress");
    assert.equal(resolved.incidents[0].state, "resolved");
    assert.ok(resolved.messages.some(message => message.text.startsWith("Practice guardian update:")));
});

test("practice journey completion and reset preserve a separate history", () => {
    let journey = startPracticeJourney(createPracticeJourney(1000), 1000);
    for (let index = 0; index < 3; index += 1) {
        journey = recordPracticeStop(journey, "picked_up", "", 13000 + index * 12000);
    }
    assert.equal(journey.status, "completed");
    assert.ok(journey.messages.some(message => message.text.includes("Practice journey completed")));

    const reset = resetPracticeJourney(journey, 20000);
    assert.equal(reset.status, "ready");
    assert.equal(reset.history.length, 1);
    assert.equal(reset.history[0].stops.filter(stop => stop.outcome).length, 3);
});

test("simulated vehicle position is calculated independently from genuine GPS data", () => {
    const origin = { latitude: -0.6, longitude: 30.65 };
    const journey = startPracticeJourney(createPracticeJourney(1000), 1000);
    const position = practiceVehiclePosition(journey, origin, 7000);
    assert.ok(position.latitude > origin.latitude);
    assert.ok(position.longitude > origin.longitude);
    assert.equal(practiceProgress(journey, 7000), 50);
});
