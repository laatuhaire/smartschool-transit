import TrackingMap from "../components/TrackingMap";
import DriverNavigation from "../../driver/DriverNavigation";
import PracticeJourneyPanel from "../../practice/PracticeJourneyPanel";
import { getTripDisplayStatus } from "../tripStatus";

export default function TrackingPage({ loadTrackingTrips, trackingLoading, trackingTrips, selectedTrackingTripId, setSelectedTrackingTripId, setSelectedTripDetails, setSafetyConfirmationFeedback, setTrackingLocation, setTrackingLocationError, setTrackingLocationLoading, formatDate, selectedTripDetails, confirmSelectedTripSafety, safetyConfirmationBusy, safetyConfirmationFeedback, trackingLocationError, trackingLocationLoading, trackingLocation, schoolLocation, role, vehicles = [], drivers = [], resolveTripIncident, recordTripStopEvent, disruptionSaving = false }) {
    return (
                    <section className="admin-panel">
                        <div className="section-heading">
                            <div>
                                <h2>Live vehicle tracking</h2>
                                <p className="muted">
                                    View the latest location reported by a driver's device.
                                    Positions refresh automatically every 10 seconds.
                                </p>
                            </div>
                            <button
                                type="button"
                                className="secondary-button"
                                onClick={loadTrackingTrips}
                                disabled={trackingLoading}
                            >
                                {trackingLoading ? "Refreshing..." : "Refresh trips"}
                            </button>
                        </div>

                        <TrackingMap
                            location={trackingLocation?.location}
                            isStale={trackingLocation?.is_stale}
                            schoolLocation={schoolLocation}
                            routeStops={selectedTripDetails?.routeStops || []}
                        />

                        <PracticeJourneyPanel role={role} schoolLocation={schoolLocation} />

                        {trackingLoading && trackingTrips.length === 0 ? (
                            <p className="muted">Loading your school's trips...</p>
                        ) : trackingTrips.length === 0 ? (
                            <div className="empty-state">
                                <h3>No trips available</h3>
                                <p>
                                    Trips will appear here after they have been created
                                    from an approved transport plan.
                                </p>
                            </div>
                        ) : (
                            <>
                                <div className="settings-grid">
                                    <label className="settings-field">
                                        <span>Select a trip</span>
                                        <select
                                            value={selectedTrackingTripId}
                                            onChange={(event) => {
                                                setSelectedTrackingTripId(event.target.value);
                                                setSelectedTripDetails(null);
                                                setSafetyConfirmationFeedback("");
                                                setTrackingLocation(null);
                                                setTrackingLocationError("");
                                                setTrackingLocationLoading(true);
                                            }}
                                        >
                                            {trackingTrips.map((trip) => (
                                                <option key={trip.id} value={trip.id}>
                                                    {`Trip #${trip.id} — ${getTripDisplayStatus(trip).label} — ${formatDate(trip.trip_date)}`}
                                                </option>
                                            ))}
                                        </select>
                                    </label>
                                </div>

                                {(() => {
                                    const selectedTrip = trackingTrips.find(
                                        (trip) =>
                                            String(trip.id) === String(selectedTrackingTripId)
                                    );

                                    if (!selectedTrip) return null;

                                    const assignedDriver = drivers.find(
                                        (driver) => Number(driver.id) === Number(selectedTrip.driver_id)
                                    );
                                    const assignedDriverVerified =
                                        String(assignedDriver?.verification_status || "").trim().toLowerCase() === "verified";
                                    const assignedDriverLicenceCurrent = Boolean(
                                        assignedDriver?.licence_expiry &&
                                        selectedTrip.trip_date &&
                                        assignedDriver.licence_expiry >= String(selectedTrip.trip_date).slice(0, 10)
                                    );

                                    return (
                                        <div className="gps-section">
                                            <div className="section-heading">
                                                <div>
                                                    <h3>Trip #{selectedTrip.id}</h3>
                                                    <p className="muted">
                                                        Trip date: {formatDate(selectedTrip.trip_date)}
                                                        {selectedTrip.scheduled_departure_time
                                                            ? ` · Scheduled departure: ${String(selectedTrip.scheduled_departure_time).slice(0, 5)} (Uganda time)`
                                                            : " · Scheduled departure time unavailable"}
                                                        {" · "}Route: {selectedTrip.route_id}
                                                        {" · "}Vehicle: {selectedTrip.vehicle_id}
                                                    </p>
                                                </div>
                                                <span className={`status-pill ${getTripDisplayStatus(selectedTrip).className}`}>
                                                    {getTripDisplayStatus(selectedTrip).label}
                                                </span>
                                            </div>

                                            {selectedTrip.state === "interrupted" && (
                                                <div className="alert error">
                                                    This trip is paused while transport management handles a breakdown, out-of-fuel stop or driver emergency. Do not treat it as a normal active journey.
                                                </div>
                                            )}

                                            <section className="subsection incident-section">
                                                <h3>Journey disruptions and guardian updates</h3>
                                                <p className="muted">
                                                    Review driver reports, arrange safe replacements and publish a clear update in the linked guardians' journey screens.
                                                </p>
                                                {!selectedTripDetails ? (
                                                    <p className="muted">Loading reported disruptions...</p>
                                                ) : (selectedTripDetails.incidents || []).length === 0 ? (
                                                    <p className="muted">No disruptions have been reported for this trip.</p>
                                                ) : (
                                                    <div className="incident-list">
                                                        {(selectedTripDetails.incidents || []).map(incident => (
                                                            <article className="incident-item" key={incident.id}>
                                                                <div className="section-heading">
                                                                    <div>
                                                                        <strong>{String(incident.incident_type).replaceAll("_", " ")}</strong>
                                                                        <span>{new Date(incident.reported_at).toLocaleString()}</span>
                                                                    </div>
                                                                    <span className={`status-pill status-${incident.state}`}>{incident.state}</span>
                                                                </div>
                                                                {incident.description && <p>{incident.description}</p>}
                                                                {incident.estimated_delay_minutes != null && (
                                                                    <p className="muted">Driver's estimated delay: {incident.estimated_delay_minutes} minutes. This is a manual estimate, not live traffic data.</p>
                                                                )}
                                                                {incident.outcome && <p className="muted">Management action: {incident.outcome}</p>}
                                                                {incident.guardian_message && <p className="muted">Guardian update: {incident.guardian_message}</p>}
                                                                {incident.state === "open" && (
                                                                    <form
                                                                        className="incident-form"
                                                                        onSubmit={event => {
                                                                            event.preventDefault();
                                                                            const values = new FormData(event.currentTarget);
                                                                            const payload = {
                                                                                state: "resolved",
                                                                                outcome: String(values.get("outcome") || "").trim(),
                                                                                guardian_message: String(values.get("guardian_message") || "").trim()
                                                                            };
                                                                            if (incident.incident_type === "vehicle_breakdown") {
                                                                                payload.replacement_vehicle_id = Number(values.get("replacement_vehicle_id"));
                                                                            }
                                                                            if (incident.incident_type === "driver_emergency") {
                                                                                payload.replacement_driver_id = Number(values.get("replacement_driver_id"));
                                                                            }
                                                                            resolveTripIncident?.(incident.id, payload);
                                                                        }}
                                                                    >
                                                                        {incident.incident_type === "vehicle_breakdown" && (
                                                                            <label className="settings-field">
                                                                                <span>Replacement vehicle (must have enough seats)</span>
                                                                                <select name="replacement_vehicle_id" required defaultValue="">
                                                                                    <option value="" disabled>Select active vehicle</option>
                                                                                    {vehicles.filter(vehicle => String(vehicle.status).toLowerCase() === "active").map(vehicle => (
                                                                                        <option key={vehicle.id} value={vehicle.id}>
                                                                                            {vehicle.plate_number} — {vehicle.name || "School vehicle"} ({vehicle.passenger_seats} seats)
                                                                                        </option>
                                                                                    ))}
                                                                                </select>
                                                                            </label>
                                                                        )}
                                                                        {incident.incident_type === "driver_emergency" && (
                                                                            <label className="settings-field">
                                                                                <span>Replacement driver (verified and licence-valid)</span>
                                                                                <select name="replacement_driver_id" required defaultValue="">
                                                                                    <option value="" disabled>Select replacement driver</option>
                                                                                    {drivers.map(driver => (
                                                                                        <option key={driver.id} value={driver.id}>
                                                                                            Driver #{driver.id} — {driver.verification_status} — licence expiry {driver.licence_expiry}
                                                                                        </option>
                                                                                    ))}
                                                                                </select>
                                                                            </label>
                                                                        )}
                                                                        <label className="settings-field">
                                                                            <span>Management action / resolution</span>
                                                                            <textarea name="outcome" rows={2} maxLength={1000} required placeholder="Record what was done and confirm students are safe." />
                                                                        </label>
                                                                        <label className="settings-field">
                                                                            <span>Message visible to linked guardians</span>
                                                                            <textarea name="guardian_message" rows={2} maxLength={1000} placeholder="Explain the delay, replacement arrangement or revised journey status." />
                                                                        </label>
                                                                        <button type="submit" className="primary-button" disabled={disruptionSaving}>
                                                                            {disruptionSaving ? "Saving..." : "Resolve disruption and update trip"}
                                                                        </button>
                                                                    </form>
                                                                )}
                                                            </article>
                                                        ))}
                                                    </div>
                                                )}
                                            </section>

                                            {selectedTripDetails && (
                                                <DriverNavigation
                                                    routeStops={selectedTripDetails.routeStops || []}
                                                    stopEvents={selectedTripDetails.stopEvents || []}
                                                    gpsLocation={trackingLocation?.location}
                                                    route={selectedTripDetails.route}
                                                />
                                            )}

                                            {selectedTrip.state === "in_progress" && selectedTripDetails && (
                                                <section className="subsection">
                                                    <h3>Pickup and student handovers</h3>
                                                    <p className="muted">
                                                        Administrator recording is available for this school's active trip. Confirm the driver's arrival and the student's handover before recording an outcome.
                                                    </p>
                                                    <div className="incident-list">
                                                        {(selectedTripDetails.routeStops || []).map((stop, index) => {
                                                            const event = (selectedTripDetails.stopEvents || []).find(
                                                                item => Number(item.student_id) === Number(stop.student_id)
                                                            );
                                                            const expectedOutcome = selectedTripDetails.direction === "AM" ? "picked_up" : "dropped_off";
                                                            return (
                                                                <article className="incident-item" key={stop.id || stop.student_id}>
                                                                    <div className="section-heading">
                                                                        <div>
                                                                            <strong>Stop {stop.sequence_number || index + 1} · Student #{stop.student_id}</strong>
                                                                            <span>{stop.planned_time ? `Planned: ${String(stop.planned_time).slice(0, 5)} Uganda time` : "Planned time unavailable"}</span>
                                                                        </div>
                                                                        <span className={`status-pill ${event ? "status-in_progress" : "status-scheduled"}`}>
                                                                            {event ? String(event.status).replaceAll("_", " ") : "Awaiting confirmation"}
                                                                        </span>
                                                                    </div>
                                                                    {event ? (
                                                                        <p className="muted">
                                                                            Recorded {event.server_time ? new Date(event.server_time).toLocaleString() : "successfully"}.
                                                                            {event.reason ? ` Reason: ${event.reason}` : ""}
                                                                        </p>
                                                                    ) : (
                                                                        <div className="incident-form">
                                                                            <button
                                                                                type="button"
                                                                                className="primary-button"
                                                                                disabled={disruptionSaving}
                                                                                onClick={() => recordTripStopEvent?.(stop.student_id, expectedOutcome)}
                                                                            >
                                                                                {selectedTripDetails.direction === "AM" ? "Confirm student picked up" : "Confirm student dropped off"}
                                                                            </button>
                                                                            <form onSubmit={event => {
                                                                                event.preventDefault();
                                                                                const reason = String(new FormData(event.currentTarget).get("absence_reason") || "").trim();
                                                                                if (reason) recordTripStopEvent?.(stop.student_id, "absent", reason);
                                                                            }}>
                                                                                <label className="settings-field">
                                                                                    <span>Reason if student is absent</span>
                                                                                    <input name="absence_reason" maxLength={500} required placeholder="Record why the student was not present" />
                                                                                </label>
                                                                                <button type="submit" className="secondary-button" disabled={disruptionSaving}>Record student absent</button>
                                                                            </form>
                                                                        </div>
                                                                    )}
                                                                </article>
                                                            );
                                                        })}
                                                    </div>
                                                </section>
                                            )}

                                            <section className="subsection safety-section">
                                                <h3>Pre-trip safety confirmation</h3>
                                                {!selectedTripDetails ? (
                                                    <p className="muted">Loading the driver's safety declaration...</p>
                                                ) : !selectedTripDetails.safetyCheck ? (
                                                    <p className="muted">Awaiting the assigned driver's safety declaration.</p>
                                                ) : selectedTripDetails.safetyCheck.confirmed_by &&
                                                    selectedTripDetails.safetyCheck.confirmed_at ? (
                                                    <p className="muted">
                                                        Confirmed by administrator (user #{selectedTripDetails.safetyCheck.confirmed_by})
                                                        {" "}at {new Date(selectedTripDetails.safetyCheck.confirmed_at).toLocaleString()}.
                                                    </p>
                                                ) : (
                                                    <>
                                                        <p className="muted">
                                                            Driver declaration received at{" "}
                                                            {selectedTripDetails.safetyCheck.driver_declared_at
                                                                ? new Date(selectedTripDetails.safetyCheck.driver_declared_at).toLocaleString()
                                                                : "an unrecorded time"}.
                                                        </p>
                                                        <p>
                                                            Recorded licence result:{" "}
                                                            <strong>{selectedTripDetails.safetyCheck.licence_valid ? "Valid" : "Invalid — requires re-check"}</strong>
                                                            {" · "}Vehicle inspection recorded:{" "}
                                                            <strong>{selectedTripDetails.safetyCheck.inspection_recorded ? "Yes" : "No"}</strong>
                                                        </p>
                                                        {assignedDriver ? (
                                                            <p className="muted">
                                                                Current driver profile: {assignedDriver.verification_status || "Unverified"}
                                                                {" · "}Licence expiry: {assignedDriver.licence_expiry || "Not recorded"}
                                                            </p>
                                                        ) : (
                                                            <p className="muted">
                                                                The assigned driver's current profile could not be loaded. Refresh the driver list before reviewing safety.
                                                            </p>
                                                        )}
                                                        {selectedTrip.state === "scheduled" &&
                                                            selectedTripDetails.safetyCheck.inspection_recorded === true &&
                                                            assignedDriver &&
                                                            assignedDriverVerified &&
                                                            assignedDriverLicenceCurrent && (
                                                            <>
                                                                {!selectedTripDetails.safetyCheck.licence_valid && (
                                                                    <p className="alert info">
                                                                        The saved declaration contains an outdated licence result. The confirmation request will re-check the assigned driver's current verified profile and licence expiry on the server before allowing confirmation.
                                                                    </p>
                                                                )}
                                                                <button
                                                                    type="button"
                                                                    className="primary-button"
                                                                    onClick={confirmSelectedTripSafety}
                                                                    disabled={safetyConfirmationBusy}
                                                                >
                                                                    {safetyConfirmationBusy
                                                                        ? "Checking and confirming..."
                                                                        : "Re-check licence and confirm safety"}
                                                                </button>
                                                            </>
                                                        )}
                                                        {selectedTrip.state === "scheduled" &&
                                                            selectedTripDetails.safetyCheck.inspection_recorded !== true && (
                                                            <p className="alert error">
                                                                Confirmation is unavailable until the driver records a completed vehicle inspection.
                                                            </p>
                                                        )}
                                                        {selectedTrip.state === "scheduled" &&
                                                            selectedTripDetails.safetyCheck.inspection_recorded === true &&
                                                            (!assignedDriver || !assignedDriverVerified || !assignedDriverLicenceCurrent) && (
                                                            <p className="alert error">
                                                                Safety cannot be confirmed. Check that the assigned driver has a verified profile and a licence valid on the trip date.
                                                            </p>
                                                        )}
                                                    </>
                                                )}
                                                {safetyConfirmationFeedback && (
                                                    <p className="muted" role="status">
                                                        {safetyConfirmationFeedback}
                                                    </p>
                                                )}
                                            </section>

                                            {selectedTrip.state !== "in_progress" && (
                                                <p className="muted">
                                                    This trip is not currently in progress.
                                                    Its last reported position may not be current.
                                                </p>
                                            )}

                                            {trackingLocationError ? (
                                                <div className="empty-state">
                                                    <p>{trackingLocationError}</p>
                                                </div>
                                            ) : trackingLocationLoading && !trackingLocation ? (
                                                <p className="muted">Retrieving the latest GPS reading...</p>
                                            ) : !trackingLocation?.location ? (
                                                <div className="empty-state">
                                                    <h3>No GPS position received</h3>
                                                    <p>
                                                        No location has been submitted for this trip yet.
                                                        Confirm that the assigned driver has started the trip,
                                                        granted browser location permission and enabled tracking.
                                                    </p>
                                                </div>
                                            ) : (
                                                <>
                                                    <div className="section-heading">
                                                        <h3>Latest reported position</h3>
                                                        <span className={`status-pill ${
                                                            trackingLocation.is_stale
                                                                ? "status-scheduled"
                                                                : "status-in_progress"
                                                        }`}>
                                                            {trackingLocation.is_stale
                                                                ? "Location is stale"
                                                                : "Recently received"}
                                                        </span>
                                                    </div>

                                                    <div className="settings-grid">
                                                        <div className="settings-field">
                                                            <span>Latitude</span>
                                                            <strong>
                                                                {Number(trackingLocation.location.latitude).toFixed(6)}
                                                            </strong>
                                                        </div>
                                                        <div className="settings-field">
                                                            <span>Longitude</span>
                                                            <strong>
                                                                {Number(trackingLocation.location.longitude).toFixed(6)}
                                                            </strong>
                                                        </div>
                                                        <div className="settings-field">
                                                            <span>GPS accuracy</span>
                                                            <strong>
                                                                {trackingLocation.location.accuracy_m == null
                                                                    ? "Not provided"
                                                                    : `${Number(trackingLocation.location.accuracy_m).toFixed(1)} m`}
                                                            </strong>
                                                        </div>
                                                        <div className="settings-field">
                                                            <span>Speed</span>
                                                            <strong>
                                                                {trackingLocation.location.speed == null
                                                                    ? "Not provided"
                                                                    : `${Number(trackingLocation.location.speed).toFixed(1)} m/s`}
                                                            </strong>
                                                        </div>
                                                        <div className="settings-field">
                                                            <span>Device reading time</span>
                                                            <strong>
                                                                {trackingLocation.location.device_time
                                                                    ? new Date(trackingLocation.location.device_time).toLocaleString()
                                                                    : "Not provided"}
                                                            </strong>
                                                        </div>
                                                        <div className="settings-field">
                                                            <span>Server received time</span>
                                                            <strong>
                                                                {trackingLocation.location.received_at
                                                                    ? new Date(trackingLocation.location.received_at).toLocaleString()
                                                                    : "Not provided"}
                                                            </strong>
                                                        </div>
                                                        <div className="settings-field">
                                                            <span>Reading age</span>
                                                            <strong>
                                                                {trackingLocation.age_seconds == null
                                                                    ? "Unknown"
                                                                    : `${trackingLocation.age_seconds} seconds`}
                                                            </strong>
                                                        </div>
                                                    </div>

                                                    {trackingLocation.is_stale && (
                                                        <p className="muted">
                                                            This position is older than the permitted freshness
                                                            window. Do not treat it as the vehicle's current position.
                                                        </p>
                                                    )}
                                                </>
                                            )}
                                        </div>
                                    );
                                })()}
                            </>
                        )}
                    </section>
    );
}
