import TrackingMap from "../components/TrackingMap";

export default function TrackingPage({ loadTrackingTrips, trackingLoading, trackingTrips, selectedTrackingTripId, setSelectedTrackingTripId, setSelectedTripDetails, setSafetyConfirmationFeedback, setTrackingLocation, setTrackingLocationError, setTrackingLocationLoading, formatDate, selectedTripDetails, confirmSelectedTripSafety, safetyConfirmationBusy, safetyConfirmationFeedback, trackingLocationError, trackingLocationLoading, trackingLocation }) {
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
                                                    {`Trip #${trip.id} — ${trip.state} — ${formatDate(trip.trip_date)}`}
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

                                    return (
                                        <div className="gps-section">
                                            <div className="section-heading">
                                                <div>
                                                    <h3>Trip #{selectedTrip.id}</h3>
                                                    <p className="muted">
                                                        Trip date: {formatDate(selectedTrip.trip_date)}
                                                        {" · "}Route: {selectedTrip.route_id}
                                                        {" · "}Vehicle: {selectedTrip.vehicle_id}
                                                    </p>
                                                </div>
                                                <span className={`status-pill status-${selectedTrip.state || "scheduled"}`}>
                                                    {String(selectedTrip.state || "unknown").replaceAll("_", " ")}
                                                </span>
                                            </div>

                                            <TrackingMap
                                                location={trackingLocation?.location}
                                                isStale={trackingLocation?.is_stale}
                                            />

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
                                                            Licence valid:{" "}
                                                            <strong>{selectedTripDetails.safetyCheck.licence_valid ? "Yes" : "No"}</strong>
                                                            {" · "}Vehicle inspection recorded:{" "}
                                                            <strong>{selectedTripDetails.safetyCheck.inspection_recorded ? "Yes" : "No"}</strong>
                                                        </p>
                                                        {selectedTrip.state === "scheduled" &&
                                                            selectedTripDetails.safetyCheck.licence_valid === true &&
                                                            selectedTripDetails.safetyCheck.inspection_recorded === true && (
                                                            <button
                                                                type="button"
                                                                className="primary-button"
                                                                onClick={confirmSelectedTripSafety}
                                                                disabled={safetyConfirmationBusy}
                                                            >
                                                                {safetyConfirmationBusy
                                                                    ? "Confirming..."
                                                                    : "Confirm safety declaration"}
                                                            </button>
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
