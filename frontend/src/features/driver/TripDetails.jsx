import { useState } from "react";
import DriverRouteMap from "./DriverRouteMap";
import DriverNavigation from "./DriverNavigation";
import { useTripDisplayStatus } from "../admin/tripStatus";

function formatDate(value) {
    if (!value) return "Not recorded";

    return new Date(value).toLocaleDateString(undefined, {
        year: "numeric",
        month: "short",
        day: "numeric",
    });
}

function formatDateTime(value) {
    if (!value) return "Not recorded";

    return new Date(value).toLocaleString();
}

function formatSpeed(speed) {
    if (typeof speed !== "number") return "Unavailable";

    return `${(speed * 3.6).toFixed(1)} km/h`;
}

function StatusPill({ trip }) {
    const status = useTripDisplayStatus(trip);

    return (
        <span className={`status-pill ${status.className}`}>
            {status.label}
        </span>
    );
}

export function TripCard({ trip, selected, onSelect }) {
    return (
        <button
            type="button"
            className={`trip-card ${selected ? "selected" : ""}`}
            onClick={onSelect}
        >
            <div className="trip-card-top">
                <span className="trip-number">Trip #{trip.id}</span>
                <StatusPill trip={trip} />
            </div>

            <p className="trip-date">{formatDate(trip.trip_date)}</p>

            <div className="trip-card-meta">
                <span>Route #{trip.route_id}</span>
                <span>Vehicle #{trip.vehicle_id}</span>
            </div>
        </button>
    );
}

export default function TripDetails({
    trip,
    details,
    schoolLocation,
    onRefresh,
    refreshing = false,
    refreshMessage = "",
    onSafetyCheck,
    onStartTrip,
    busy,
    inspectionRecorded,
    setInspectionRecorded,
    tracking,
    setTracking,
    gpsLocation,
    gpsStatus,
    gpsError,
    onRecordStop,
    onReportIncident,
    onCompleteTrip,
}) {
    const safetyCheck = details?.safetyCheck;
    const route = details?.route;
    const routeStops = details?.routeStops ?? [];
    const stopEvents = details?.stopEvents ?? [];
    const incidents = details?.incidents ?? [];
    const direction = details?.direction ?? "AM";
    const [absenceReasons, setAbsenceReasons] = useState({});
    const [incidentType, setIncidentType] = useState("traffic_delay");
    const [incidentDescription, setIncidentDescription] = useState("");
    const [estimatedDelay, setEstimatedDelay] = useState("");
    const stopEventsByStudent = new Map(
        stopEvents.map(event => [Number(event.student_id), event])
    );

    const canStart =
        trip.state === "scheduled" &&
        safetyCheck?.licence_valid === true &&
        safetyCheck?.inspection_recorded === true &&
        Boolean(safetyCheck?.confirmed_by && safetyCheck?.confirmed_at);

    return (
        <section className="details-panel">
            <div className="section-heading">
                <div>
                    <p className="eyebrow">TRIP DETAILS</p>
                    <h2>Trip #{trip.id}</h2>
                </div>
                <StatusPill state={trip.state} />
            </div>

            <div className="detail-grid">
                <div className="detail-item">
                    <span>Trip date</span>
                    <strong>{formatDate(trip.trip_date)}</strong>
                </div>
                <div className="detail-item">
                    <span>Scheduled departure (Uganda time)</span>
                    <strong>{trip.scheduled_departure_time
                        ? String(trip.scheduled_departure_time).slice(0, 5)
                        : "Not available"}</strong>
                </div>
                <div className="detail-item">
                    <span>Route</span>
                    <strong>#{trip.route_id}</strong>
                </div>
                <div className="detail-item">
                    <span>Vehicle</span>
                    <strong>#{trip.vehicle_id}</strong>
                </div>
                <div className="detail-item">
                    <span>Started</span>
                    <strong>{formatDateTime(trip.started_at)}</strong>
                </div>
            </div>

            {route && (
                <section className="subsection">
                    <h3>Route information</h3>
                    <div className="detail-grid">
                        <div className="detail-item">
                            <span>Distance</span>
                            <strong>{route.distance_km} km</strong>
                        </div>
                        <div className="detail-item">
                            <span>Estimated duration</span>
                            <strong>{route.estimated_minutes} minutes</strong>
                        </div>
                        <div className="detail-item">
                            <span>Estimated fuel</span>
                            <strong>{route.estimated_fuel_l} litres</strong>
                        </div>
                        <div className="detail-item">
                            <span>Seats assigned</span>
                            <strong>{route.seats_used}</strong>
                        </div>
                    </div>
                </section>
            )}

            {routeStops.length > 0 && (
                <DriverRouteMap
                    routeStops={routeStops}
                    gpsLocation={gpsLocation}
                    tripState={trip.state}
                    schoolLocation={schoolLocation}
                />
            )}

            {trip.state === "in_progress" && routeStops.length > 0 && (
                <DriverNavigation
                    routeStops={routeStops}
                    stopEvents={stopEvents}
                    gpsLocation={gpsLocation}
                    route={route}
                />
            )}

            {trip.state === "scheduled" && (
                <section className="subsection safety-section">
                    <h3>Pre-trip safety declaration</h3>

                    {safetyCheck ? (
                        <div className="safety-result">
                            <p>
                                Driver declaration:{" "}
                                {formatDateTime(safetyCheck.driver_declared_at)}
                            </p>
                            <p>
                                Licence valid:{" "}
                                <strong>
                                    {safetyCheck.licence_valid ? "Yes" : "No"}
                                </strong>
                            </p>
                            <p>
                                Vehicle inspection recorded:{" "}
                                <strong>
                                    {safetyCheck.inspection_recorded ? "Yes" : "No"}
                                </strong>
                            </p>
                            <p>
                                Administrator confirmation:{" "}
                                <strong>
                                    {safetyCheck.confirmed_by
                                        ? "Confirmed " + formatDateTime(safetyCheck.confirmed_at)
                                        : "Awaiting transport administrator"}
                                </strong>
                            </p>

                            {!canStart && (
                                <div className={safetyCheck.licence_valid && safetyCheck.inspection_recorded ? "alert info" : "alert error"}>
                                    {safetyCheck.licence_valid && safetyCheck.inspection_recorded
                                        ? "Your declaration is recorded. The trip can start after a transport administrator confirms the safety check."
                                        : "The safety declaration did not pass the server checks. Contact your transport administrator before the trip."}
                                </div>
                            )}
                        </div>
                    ) : (
                        <>
                            <p className="muted">
                                Complete the vehicle inspection before making
                                the declaration. The server will verify your
                                driving licence.
                            </p>

                            <label className="check-row">
                                <input
                                    type="checkbox"
                                    checked={inspectionRecorded}
                                    onChange={(event) =>
                                        setInspectionRecorded(event.target.checked)
                                    }
                                />
                                I have completed the vehicle safety inspection.
                            </label>

                            <button
                                className="primary-button"
                                disabled={!inspectionRecorded || busy}
                                onClick={onSafetyCheck}
                            >
                                {busy ? "Submitting..." : "Submit safety declaration"}
                            </button>
                        </>
                    )}

                    {canStart && (
                        <button
                            className="primary-button start-button"
                            disabled={busy}
                            onClick={onStartTrip}
                        >
                            Start trip
                        </button>
                    )}
                </section>
            )}

            {trip.state === "in_progress" && (
                <section className="subsection gps-section">
                    <div className="section-heading">
                        <div>
                            <h3>Vehicle GPS tracking</h3>
                            <p className="muted">
                                Uses this device's actual location.
                            </p>
                        </div>
                        <span className={`connection-dot ${tracking ? "online" : ""}`} />
                    </div>

                    <div className="gps-status">
                        <strong>{gpsStatus}</strong>
                        {gpsError && <p className="alert error">{gpsError}</p>}
                    </div>

                    {gpsLocation && (
                        <div className="detail-grid gps-values">
                            <div className="detail-item">
                                <span>Latitude</span>
                                <strong>{gpsLocation.latitude.toFixed(6)}</strong>
                            </div>
                            <div className="detail-item">
                                <span>Longitude</span>
                                <strong>{gpsLocation.longitude.toFixed(6)}</strong>
                            </div>
                            <div className="detail-item">
                                <span>Accuracy</span>
                                <strong>
                                    {Math.round(gpsLocation.accuracy)} metres
                                </strong>
                            </div>
                            <div className="detail-item">
                                <span>Speed</span>
                                <strong>{formatSpeed(gpsLocation.speed)}</strong>
                            </div>
                        </div>
                    )}

                    <p className="muted small-text">
                        Location updates are sent while this page is active.
                        A browser may suspend GPS tracking when the page is
                        backgrounded or the device is locked.
                    </p>

                    <button
                        className={tracking ? "secondary-button" : "primary-button"}
                        onClick={() => setTracking(!tracking)}
                    >
                        {tracking ? "Stop GPS sharing" : "Start GPS sharing"}
                    </button>
                </section>
            )}

            {trip.state === "in_progress" && (
                <>
                    <section className="subsection handover-section">
                        <div className="section-heading">
                            <div>
                                <h3>Student handover</h3>
                                <p className="muted">
                                    Record the actual outcome for every student assigned to this route.
                                </p>
                            </div>
                            <span className="status-pill">{direction} route</span>
                        </div>

                        {routeStops.length === 0 ? (
                            <p className="empty-state">
                                No route stops were returned for this trip. Contact transport management before completing the trip.
                            </p>
                        ) : (
                            <div className="handover-list">
                                {routeStops
                                    .slice()
                                    .sort((a, b) => Number(a.sequence_number) - Number(b.sequence_number))
                                    .map(stop => {
                                        const event = stopEventsByStudent.get(Number(stop.student_id));
                                        const expectedOutcome = direction === "AM" ? "picked_up" : "dropped_off";
                                        const isAccountedFor = event && (
                                            event.status === expectedOutcome || event.status === "absent"
                                        );

                                        return (
                                            <article className="handover-item" key={stop.id}>
                                                <div className="handover-item-heading">
                                                    <div>
                                                        <strong>Stop {stop.sequence_number} · Student #{stop.student_id}</strong>
                                                        <span>Planned time: {stop.planned_time || "Not recorded"}</span>
                                                    </div>
                                                    {event ? <StatusPill state={event.status} /> : <span className="status-pill">Not recorded</span>}
                                                </div>

                                                {!isAccountedFor && (
                                                    <div className="handover-actions">
                                                        <button
                                                            type="button"
                                                            className="primary-button"
                                                            disabled={busy}
                                                            onClick={() => onRecordStop(stop.student_id, expectedOutcome)}
                                                        >
                                                            Mark {expectedOutcome.replace("_", " ")}
                                                        </button>
                                                        <div className="absence-action">
                                                            <input
                                                                type="text"
                                                                maxLength={100}
                                                                value={absenceReasons[stop.student_id] || ""}
                                                                onChange={event => setAbsenceReasons(current => ({
                                                                    ...current,
                                                                    [stop.student_id]: event.target.value
                                                                }))}
                                                                placeholder="Reason if student is absent"
                                                                aria-label={"Absence reason for student " + stop.student_id}
                                                            />
                                                            <button
                                                                type="button"
                                                                className="secondary-button"
                                                                disabled={busy || !absenceReasons[stop.student_id]?.trim()}
                                                                onClick={() => onRecordStop(stop.student_id, "absent", absenceReasons[stop.student_id].trim())}
                                                            >
                                                                Mark absent
                                                            </button>
                                                        </div>
                                                    </div>
                                                )}

                                                {event?.reason && <p className="muted small-text">Recorded reason: {event.reason}</p>}
                                            </article>
                                        );
                                    })}
                            </div>
                        )}
                    </section>

                    <section className="subsection incident-section">
                        <h3>Report an incident</h3>
                        <p className="muted">
                            Report a problem on this active trip. An administrator must record the outcome before the trip can be completed.
                        </p>
                        <form
                            className="incident-form"
                            onSubmit={event => {
                                event.preventDefault();
                                onReportIncident({
                                    incident_type: incidentType,
                                    description: incidentDescription,
                                    estimated_delay_minutes: estimatedDelay === "" ? null : Number(estimatedDelay)
                                });
                                setIncidentDescription("");
                                setEstimatedDelay("");
                            }}
                        >
                            <label htmlFor="incident-type">What happened?</label>
                            <select
                                id="incident-type"
                                value={incidentType}
                                onChange={event => setIncidentType(event.target.value)}
                                required
                            >
                                <option value="traffic_delay">Traffic or road delay</option>
                                <option value="vehicle_breakdown">Vehicle breakdown</option>
                                <option value="out_of_fuel">Vehicle out of fuel</option>
                                <option value="driver_emergency">Driver emergency</option>
                                <option value="other">Other disruption</option>
                            </select>
                            <label htmlFor="incident-description">Details for transport management</label>
                            <textarea
                                id="incident-description"
                                rows={2}
                                maxLength={1000}
                                value={incidentDescription}
                                onChange={event => setIncidentDescription(event.target.value)}
                                placeholder="Describe the situation and the students affected."
                            />
                            {incidentType === "traffic_delay" && (
                                <label htmlFor="estimated-delay">
                                    Estimated delay (minutes, if known)
                                    <input
                                        id="estimated-delay"
                                        type="number"
                                        min="0"
                                        max="1440"
                                        value={estimatedDelay}
                                        onChange={event => setEstimatedDelay(event.target.value)}
                                    />
                                </label>
                            )}
                            <button type="submit" className="secondary-button" disabled={busy}>
                                Report incident
                            </button>
                        </form>

                        {incidents.length > 0 && (
                            <div className="incident-list">
                                <h4>Reported incidents</h4>
                                {incidents.map(incident => (
                                    <article className="incident-item" key={incident.id}>
                                        <div>
                                            <strong>{incident.incident_type.replaceAll("_", " ")}</strong>
                                            <span>{formatDateTime(incident.reported_at)}</span>
                                        </div>
                                        <StatusPill state={incident.state} />
                                        {incident.outcome && <p className="muted small-text">{incident.outcome}</p>}
                                    </article>
                                ))}
                            </div>
                        )}
                    </section>

                    <section className="subsection completion-section">
                        <h3>Complete trip</h3>
                        <p className="muted">
                            The server checks that every assigned student is accounted for and all reported incidents have been resolved.
                        </p>
                        <button type="button" className="primary-button" disabled={busy} onClick={onCompleteTrip}>
                            Complete trip
                        </button>
                    </section>
                </>
            )}

            {trip.state === "interrupted" && (
                <section className="subsection">
                    <div className="alert error">
                        This trip is temporarily paused following a reported breakdown, out-of-fuel stop or driver emergency. Keep students safe and wait for transport management to arrange the next step.
                    </div>
                    {incidents.filter(incident => incident.state === "open").map(incident => (
                        <article className="incident-item" key={incident.id}>
                            <strong>{String(incident.incident_type).replaceAll("_", " ")}</strong>
                            {incident.description && <p>{incident.description}</p>}
                            <span>Reported {formatDateTime(incident.reported_at)}</span>
                        </article>
                    ))}
                    <button type="button" className="text-button" onClick={onRefresh} disabled={busy || refreshing}>
                        {refreshing ? "Refreshing..." : "Refresh trip status"}
                    </button>
                </section>
            )}

            {trip.state === "completed" && (
                <div className="alert success">
                    This trip has been completed.
                </div>
            )}

            <div className="panel-footer">
                <button type="button" className="text-button" onClick={onRefresh} disabled={busy || refreshing}>
                    {refreshing ? "Refreshing..." : "Refresh trip details"}
                </button>
                {refreshMessage && <p className="muted small-text" role="status">{refreshMessage}</p>}
            </div>
        </section>
    );
}
