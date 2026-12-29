import { useEffect, useMemo, useRef, useState } from "react";
import JourneyMap from "../driver/JourneyMap";
import {
    createPracticeJourney,
    pausePracticeJourney,
    practiceProgress,
    practiceVehiclePosition,
    practiceStopsWithCoordinates,
    readPracticeJourney,
    recordPracticeStop,
    reportPracticeIncident,
    resetPracticeJourney,
    resolvePracticeIncident,
    savePracticeJourney,
    startPracticeJourney
} from "./practiceJourney";
import "./PracticeJourneyPanel.css";

export default function PracticeJourneyPanel({ role = "", schoolLocation = null }) {
    const isManager = ["Transport Administrator", "System Administrator"].includes(role);
    const canOperate = isManager || role === "Driver";
    const [journeyState, setJourney] = useState(null);
    const [now, setNow] = useState(0);
    const journey = journeyState || createPracticeJourney(0);
    const [incidentType, setIncidentType] = useState("traffic_delay");
    const [incidentDescription, setIncidentDescription] = useState("");
    const [absenceReason, setAbsenceReason] = useState("");
    const [managementOutcome, setManagementOutcome] = useState({});
    const [guardianMessage, setGuardianMessage] = useState({});
    const channelRef = useRef(null);

    useEffect(() => {
        const refresh = () => setJourney(readPracticeJourney());
        queueMicrotask(() => {
            refresh();
            setNow(Date.now());
        });
        window.addEventListener("storage", refresh);
        let channel;
        if ("BroadcastChannel" in window) {
            channel = new BroadcastChannel("sst-practice-journey");
            channel.onmessage = refresh;
            channelRef.current = channel;
        }
        const clock = window.setInterval(() => setNow(Date.now()), 500);
        return () => {
            window.removeEventListener("storage", refresh);
            window.clearInterval(clock);
            channel?.close();
            channelRef.current = null;
        };
    }, []);

    const progress = practiceProgress(journey, now);
    const origin = useMemo(() => {
        if (schoolLocation?.latitude === null || schoolLocation?.latitude === undefined ||
            schoolLocation?.longitude === null || schoolLocation?.longitude === undefined ||
            !Number.isFinite(Number(schoolLocation.latitude)) ||
            !Number.isFinite(Number(schoolLocation.longitude))) return null;
        return { latitude: Number(schoolLocation.latitude), longitude: Number(schoolLocation.longitude) };
    }, [schoolLocation?.latitude, schoolLocation?.longitude]);
    const position = origin ? practiceVehiclePosition(journey, origin, now) : null;
    const mapStops = useMemo(() => origin ? practiceStopsWithCoordinates(origin).map((point, index) => ({
        ...journey.stops[index],
        ...point,
        sequence_number: index + 1
    })) : [], [origin, journey.stops]);
    const currentStop = journey.stops[journey.currentStopIndex] || null;
    const openIncident = journey.incidents.find(item => item.state === "open");

    function commit(next) {
        savePracticeJourney(next);
        setJourney(next);
        channelRef.current?.postMessage({ type: "updated" });
    }

    function start() {
        commit(startPracticeJourney(readPracticeJourney(), now));
    }

    function pause() {
        commit(pausePracticeJourney(readPracticeJourney(), now));
    }

    function reset() {
        commit(resetPracticeJourney(readPracticeJourney(), now));
        setAbsenceReason("");
        setIncidentDescription("");
    }

    function recordOutcome(outcome) {
        const latest = readPracticeJourney();
        const next = recordPracticeStop(latest, outcome, absenceReason, now);
        if (next !== latest) {
            commit(next);
            setAbsenceReason("");
        }
    }

    function submitIncident(event) {
        event.preventDefault();
        const latest = readPracticeJourney();
        const next = reportPracticeIncident(latest, incidentType, incidentDescription, now);
        if (next !== latest) {
            commit(next);
            setIncidentDescription("");
        }
    }

    function resolveIncident(event, incident) {
        event.preventDefault();
        const outcome = String(managementOutcome[incident.id] || "").trim();
        const message = String(guardianMessage[incident.id] || "").trim();
        const latest = readPracticeJourney();
        const next = resolvePracticeIncident(latest, incident.id, outcome, message, now);
        if (next !== latest) commit(next);
    }

    return (
        <section className="practice-journey-panel" aria-label="Presentation demonstration mode">
            <div className="practice-heading">
                <div>
                    <p className="practice-eyebrow">SEPARATE PRACTICE ENVIRONMENT</p>
                    <h2>Presentation demonstration mode</h2>
                    <p>Rehearse a complete school transport journey with practice students, simulated movement, handovers, disruptions and guardian updates.</p>
                </div>
                <span className={`practice-status practice-status-${journey.status}`}>
                    {journey.status.replaceAll("_", " ")}
                </span>
            </div>

            <div className="practice-notice" role="note">
                Simulated location and practice records only. This experience does not change real trips, attendance, incidents or GPS records, and it does not send SMS, email or push notifications to real guardians. Updates are shared between SmartSchool Transit workspaces open in this browser.
            </div>

            {origin && (
                <JourneyMap
                    title="Practice journey map"
                    subtitle="Watch the simulated vehicle move along the practice route. Stop markers change as practice student outcomes are recorded."
                    origin={origin}
                    stops={mapStops}
                    vehiclePosition={position}
                    vehicleLabel="Simulated practice vehicle"
                    simulated
                    followVehicle={journey.status === "in_progress"}
                />
            )}

            {!origin && <p className="practice-muted">The practice map is waiting for the registered school coordinates.</p>}

            <div className="practice-controls">
                {canOperate && journey.status === "ready" && <button type="button" onClick={start}>Start practice journey</button>}
                {canOperate && journey.status === "in_progress" && <button type="button" onClick={pause}>Pause journey</button>}
                {canOperate && journey.status === "paused" && <button type="button" onClick={start}>Resume journey</button>}
                {canOperate && isManager && <button type="button" className="practice-secondary" onClick={reset}>Reset practice journey</button>}
            </div>

            <div className="practice-progress-block">
                <div className="practice-progress-label">
                    <strong>{journey.status === "completed" ? "Journey completed" : currentStop ? `Travelling to ${currentStop.label}` : "All stops accounted for"}</strong>
                    <span>{progress}%</span>
                </div>
                <div className="practice-progress-track"><span style={{ width: `${progress}%` }} /></div>
                {position && <p className="practice-muted">Simulated vehicle position: {position.latitude.toFixed(6)}, {position.longitude.toFixed(6)}</p>}
                {journey.status === "in_progress" && progress < 100 && (
                    <p className="practice-muted">The practice vehicle is travelling. It will reach the next practice stop shortly.</p>
                )}
                {journey.status === "in_progress" && progress >= 100 && (
                    <p className="practice-arrival">Practice vehicle has reached {currentStop?.label}. Confirm the student outcome to continue.</p>
                )}
            </div>

            <div className="practice-stop-list">
                {journey.stops.map((stop, index) => (
                    <article className="practice-stop" key={stop.id}>
                        <div>
                            <strong>Stop {index + 1}: {stop.label}</strong>
                            <span>{stop.student}</span>
                        </div>
                        <span className={`practice-outcome ${stop.outcome ? "is-recorded" : ""}`}>
                            {stop.outcome ? stop.outcome.replaceAll("_", " ") : "Awaiting handover"}
                        </span>
                        {canOperate && journey.status === "in_progress" &&
                            index === journey.currentStopIndex && progress >= 100 && !stop.outcome && (
                            <div className="practice-handover">
                                <button type="button" onClick={() => recordOutcome("picked_up")}>Mark picked up</button>
                                <form onSubmit={event => { event.preventDefault(); recordOutcome("absent"); }}>
                                    <input value={absenceReason} onChange={event => setAbsenceReason(event.target.value)} placeholder="Reason if student is absent" required />
                                    <button type="submit" className="practice-secondary">Mark absent</button>
                                </form>
                            </div>
                        )}
                    </article>
                ))}
            </div>

            {canOperate && journey.status === "in_progress" && (
                <form className="practice-incident-form" onSubmit={submitIncident}>
                    <h3>Report a practice disruption</h3>
                    <select value={incidentType} onChange={event => setIncidentType(event.target.value)}>
                        <option value="traffic_delay">Traffic or road delay</option>
                        <option value="vehicle_breakdown">Vehicle breakdown</option>
                        <option value="vehicle_out_of_fuel">Vehicle out of fuel</option>
                        <option value="driver_emergency">Driver emergency</option>
                        <option value="other">Other disruption</option>
                    </select>
                    <textarea value={incidentDescription} onChange={event => setIncidentDescription(event.target.value)} placeholder="Describe the practice disruption" required rows={2} />
                    <button type="submit">Report practice disruption</button>
                </form>
            )}

            {isManager && openIncident && (
                <form className="practice-incident-form" onSubmit={event => resolveIncident(event, openIncident)}>
                    <h3>Management response</h3>
                    <p><strong>{openIncident.type.replaceAll("_", " ")}</strong>: {openIncident.description}</p>
                    <textarea value={managementOutcome[openIncident.id] || ""} onChange={event => setManagementOutcome(current => ({ ...current, [openIncident.id]: event.target.value }))} placeholder="Record the management action and safe resolution" required rows={2} />
                    <textarea value={guardianMessage[openIncident.id] || ""} onChange={event => setGuardianMessage(current => ({ ...current, [openIncident.id]: event.target.value }))} placeholder="Practice guardian update (optional)" rows={2} />
                    <button type="submit">Resolve disruption and update practice guardians</button>
                </form>
            )}

            <div className="practice-message-feed">
                <h3>Practice guardian and journey updates</h3>
                {journey.messages.length ? journey.messages.slice().reverse().map(message => (
                    <p key={message.id}><span>{new Date(message.at).toLocaleTimeString()}</span>{message.text}</p>
                )) : <p className="practice-muted">Journey updates will appear here as the practice journey progresses.</p>}
            </div>

            {journey.history.length > 0 && (
                <details className="practice-history">
                    <summary>Practice journey history ({journey.history.length})</summary>
                    {journey.history.slice().reverse().map(item => (
                        <article key={item.id}>
                            <strong>{item.status.replaceAll("_", " ")}</strong>
                            <span>{item.stops.filter(stop => stop.outcome).length} student outcomes recorded · {item.incidents.length} disruptions</span>
                        </article>
                    ))}
                </details>
            )}
        </section>
    );
}
