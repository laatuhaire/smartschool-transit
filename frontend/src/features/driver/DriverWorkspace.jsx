import { useCallback, useEffect, useRef, useState } from "react";
import { apiRequest } from "../../services/api";
import TripDetails, { TripCard } from "./TripDetails";
import PracticeJourneyPanel from "../practice/PracticeJourneyPanel";

export default function DriverWorkspace({ session, onLogout, sessionWarning = false }) {
    const [trips, setTrips] = useState([]);
    const [selectedTrip, setSelectedTrip] = useState(null);
    const [details, setDetails] = useState(null);
    const [loadingTrips, setLoadingTrips] = useState(false);
    const [busy, setBusy] = useState(false);
    const [refreshingDetails, setRefreshingDetails] = useState(false);
    const [refreshMessage, setRefreshMessage] = useState("");
    const [error, setError] = useState("");
    const [inspectionRecorded, setInspectionRecorded] = useState(false);

    const [tracking, setTracking] = useState(false);
    const [gpsStatus, setGpsStatus] = useState("GPS sharing is off.");
    const [gpsError, setGpsError] = useState("");
    const [gpsLocation, setGpsLocation] = useState(null);
    const [schoolLocation, setSchoolLocation] = useState(null);

    const watchIdRef = useRef(null);
    const lastSentAtRef = useRef(0);
    const sendingRef = useRef(false);

    const logout = onLogout;

    const loadTrips = useCallback(async (token) => {
        setLoadingTrips(true);
        setError("");

        try {
            const data = await apiRequest("/trips", token);
            setTrips(Array.isArray(data.trips) ? data.trips : []);
        } catch (requestError) {
            setError(requestError.message);

            if (requestError.message.includes("session has expired")) {
                logout();
            }
        } finally {
            setLoadingTrips(false);
        }
    }, [logout]);

    useEffect(() => {
        const schoolId = session.user?.school_id;
        if (!schoolId || !session?.token) return undefined;
        let cancelled = false;
        apiRequest(`/schools/${schoolId}`, session.token)
            .then(result => {
                if (!cancelled) setSchoolLocation(result.data || null);
            })
            .catch(() => {
                if (!cancelled) setSchoolLocation(null);
            });
        return () => { cancelled = true; };
    }, [session?.user?.school_id, session?.token]);

    useEffect(() => {
        let cancelled = false;

        queueMicrotask(() => {
            if (cancelled) return;

            if (session?.token && session.user?.role === "Driver") {
                loadTrips(session.token);
            } else {
                setTrips([]);
                setSelectedTrip(null);
                setDetails(null);
            }
        });

        return () => {
            cancelled = true;
        };
    }, [session?.token, session?.user?.role, loadTrips]);

    const openTrip = useCallback(async (trip) => {
        setSelectedTrip(trip);
        setDetails(null);
        setError("");
        setInspectionRecorded(false);
        setGpsLocation(null);
        setTracking(false);

        try {
            const data = await apiRequest(`/trips/${trip.id}`, session.token);
            setDetails(data);
        } catch (requestError) {
            setError(requestError.message);
        }
    }, [session.token]);

    useEffect(() => {
        if (selectedTrip || trips.length === 0) return undefined;
        const activeTrip = trips.find(trip => trip.state === "in_progress") || trips[0];
        let cancelled = false;
        queueMicrotask(() => {
            if (!cancelled) void openTrip(activeTrip);
        });
        return () => { cancelled = true; };
    }, [trips, selectedTrip, openTrip]);

    async function refreshDetails() {
        if (!selectedTrip || !session || refreshingDetails) return;

        setRefreshingDetails(true);
        setRefreshMessage("");
        setError("");

        try {
            const data = await apiRequest(
                `/trips/${selectedTrip.id}`,
                session.token
            );

            setDetails(data);
            setSelectedTrip(data.trip);

            await loadTrips(session.token);
            setRefreshMessage("Trip details refreshed successfully.");
        } catch (requestError) {
            setError(requestError.message);
            setRefreshMessage("");
        } finally {
            setRefreshingDetails(false);
        }
    }

    async function submitSafetyCheck() {
        if (!selectedTrip || !inspectionRecorded) return;

        setBusy(true);
        setError("");

        try {
            await apiRequest(
                `/trips/${selectedTrip.id}/safety-check`,
                session.token,
                {
                    method: "POST",
                    body: JSON.stringify({ inspection_recorded: true }),
                }
            );

            await refreshDetails();
        } catch (requestError) {
            setError(requestError.message);
        } finally {
            setBusy(false);
        }
    }

    async function startTrip() {
        if (!selectedTrip) return;

        setBusy(true);
        setError("");

        try {
            await apiRequest(
                `/trips/${selectedTrip.id}/start`,
                session.token,
                { method: "PATCH" }
            );

            setTracking(false);
            await refreshDetails();
        } catch (requestError) {
            setError(requestError.message);
        } finally {
            setBusy(false);
        }
    }

    async function recordStop(studentId, status, reason = null) {
        if (!selectedTrip) return;

        setBusy(true);
        setError("");

        try {
            await apiRequest(
                `/trips/${selectedTrip.id}/stops`,
                session.token,
                { method: "POST", body: JSON.stringify({ student_id: studentId, status, reason }) }
            );
            await refreshDetails();
        } catch (requestError) {
            setError(requestError.message);
        } finally {
            setBusy(false);
        }
    }

    async function reportIncident(incidentDetails) {
        if (!selectedTrip || !incidentDetails?.incident_type) return;

        setBusy(true);
        setError("");

        try {
            await apiRequest(
                `/trips/${selectedTrip.id}/incidents`,
                session.token,
                { method: "POST", body: JSON.stringify(incidentDetails) }
            );
            await refreshDetails();
        } catch (requestError) {
            setError(requestError.message);
        } finally {
            setBusy(false);
        }
    }

    async function completeTrip() {
        if (!selectedTrip) return;

        setBusy(true);
        setError("");

        try {
            await apiRequest(
                `/trips/${selectedTrip.id}/complete`,
                session.token,
                { method: "PATCH", body: JSON.stringify({}) }
            );
            setTracking(false);
            await refreshDetails();
        } catch (requestError) {
            setError(requestError.message);
        } finally {
            setBusy(false);
        }
    }

    useEffect(() => {
        if (
            !tracking ||
            !selectedTrip ||
            selectedTrip.state !== "in_progress"
        ) {
            return undefined;
        }

        if (!navigator.geolocation) {
            queueMicrotask(() => {
                setGpsError("This browser does not support geolocation.");
                setGpsStatus("GPS unavailable.");
                setTracking(false);
            });
            return undefined;
        }

        queueMicrotask(() => {
            setGpsError("");
            setGpsStatus("Waiting for device location...");
        });

        watchIdRef.current = navigator.geolocation.watchPosition(
            async (position) => {
                const coords = position.coords;

                const actualLocation = {
                    latitude: coords.latitude,
                    longitude: coords.longitude,
                    accuracy: coords.accuracy,
                    speed: coords.speed,
                    timestamp: position.timestamp,
                };

                setGpsLocation(actualLocation);
                setGpsStatus("Device location acquired.");

                const now = Date.now();

                // Send at most one actual GPS reading every 10 seconds.
                if (
                    now - lastSentAtRef.current < 10000 ||
                    sendingRef.current
                ) {
                    return;
                }

                sendingRef.current = true;

                try {
                    await apiRequest(
                        `/trips/${selectedTrip.id}/location`,
                        session.token,
                        {
                            method: "POST",
                            body: JSON.stringify({
                                latitude: coords.latitude,
                                longitude: coords.longitude,
                                accuracy_m: coords.accuracy,
                                speed: coords.speed,
                                device_time: new Date(position.timestamp).toISOString(),
                            }),
                        }
                    );

                    lastSentAtRef.current = now;
                    setGpsStatus(
                        `Location sent successfully at ${new Date().toLocaleTimeString()}.`
                    );
                } catch (requestError) {
                    setGpsError(requestError.message);
                    setGpsStatus("Location submission failed.");
                } finally {
                    sendingRef.current = false;
                }
            },
            (geoError) => {
                const messages = {
                    1: "Location permission was denied. Allow location access in your browser settings.",
                    2: "Your device could not determine its current location.",
                    3: "The request for device location timed out.",
                };

                setGpsError(messages[geoError.code] || geoError.message);
                setGpsStatus("GPS location unavailable.");
            },
            {
                enableHighAccuracy: true,
                maximumAge: 5000,
                timeout: 15000,
            }
        );

        return () => {
            if (watchIdRef.current !== null) {
                navigator.geolocation.clearWatch(watchIdRef.current);
                watchIdRef.current = null;
            }
        };
    }, [tracking, selectedTrip, selectedTrip?.id, selectedTrip?.state, session?.token]);

    const isDriver = true;

    return (
        <div className="app-shell">
            <aside className="sidebar">
                <div className="sidebar-brand">
                    <div className="brand-mark small-mark">ST</div>
                    <div>
                        <strong>SmartSchool</strong>
                        <span>Transit</span>
                    </div>
                </div>

                <div className="sidebar-label">WORKSPACE</div>
                <div className="nav-item active">
                    <span className="nav-icon">▦</span>
                    {isDriver ? "My trips" : "Trips"}
                </div>

                <div className="sidebar-bottom">
                    <div className="user-summary">
                        <div className="avatar">
                            {(session.user?.full_name || "U").charAt(0).toUpperCase()}
                        </div>
                        <div className="user-details">
                            <strong>{session.user?.full_name || "User"}</strong>
                            <span>{session.user?.role}</span>
                        </div>
                    </div>

                    <button className="logout-button" onClick={logout}>
                        Sign out
                    </button>
                </div>
            </aside>

            <main className="main-content">
                {sessionWarning && <div className="alert info page-alert">Your session will expire in about five minutes. Save your work and sign in again when convenient.</div>}
                <header className="topbar">
                    <div>
                        <p className="eyebrow">TRANSPORT WORKSPACE</p>
                        <h1>{isDriver ? "My trips" : "Trip management"}</h1>
                    </div>
                    <div className="topbar-user">
                        <span className="connection-dot online" />
                        Signed in
                    </div>
                </header>

                {error && <div className="alert error page-alert">{error}</div>}

                <PracticeJourneyPanel role={session.user?.role} schoolLocation={schoolLocation} />

                <div className="workspace-grid">
                    <section className="trips-panel">
                        <div className="section-heading">
                            <div>
                                <h2>Assigned trips</h2>
                                <p className="muted">
                                    Trips returned by the transport API.
                                </p>
                            </div>
                            <button
                                className="icon-button"
                                onClick={() => loadTrips(session.token)}
                                title="Refresh trips"
                            >
                                ↻
                            </button>
                        </div>

                        {loadingTrips ? (
                            <p className="empty-state">Loading trips...</p>
                        ) : trips.length === 0 ? (
                            <p className="empty-state">
                                No trips are currently assigned to this account.
                            </p>
                        ) : (
                            <div className="trip-list">
                                {trips.map((trip) => (
                                    <TripCard
                                        key={trip.id}
                                        trip={trip}
                                        selected={selectedTrip?.id === trip.id}
                                        onSelect={() => openTrip(trip)}
                                    />
                                ))}
                            </div>
                        )}
                    </section>

                    {selectedTrip && (
                        details ? (
                            <TripDetails
                                trip={selectedTrip}
                                details={details}
                                schoolLocation={schoolLocation}
                                onRefresh={refreshDetails}
                                refreshing={refreshingDetails}
                                refreshMessage={refreshMessage}
                                onSafetyCheck={submitSafetyCheck}
                                onStartTrip={startTrip}
                                busy={busy}
                                inspectionRecorded={inspectionRecorded}
                                setInspectionRecorded={setInspectionRecorded}
                                tracking={tracking}
                                setTracking={setTracking}
                                gpsLocation={gpsLocation}
                                gpsStatus={gpsStatus}
                                gpsError={gpsError}
                                onRecordStop={recordStop}
                                onReportIncident={reportIncident}
                                onCompleteTrip={completeTrip}
                            />
                        ) : (
                            <section className="details-panel">
                                <p className="empty-state">
                                    Loading trip details...
                                </p>
                            </section>
                        )
                    )}

                    {!selectedTrip && (
                        <section className="details-panel empty-details">
                            <div className="empty-icon">↗</div>
                            <h2>Select a trip</h2>
                            <p className="muted">
                                Choose a trip to view its details and available
                                driver actions.
                            </p>
                        </section>
                    )}
                </div>
            </main>
        </div>
    );
}

