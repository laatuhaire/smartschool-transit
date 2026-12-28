import { useCallback, useEffect, useRef, useState } from "react";
import { apiRequest } from "./services/api";
import AdminWorkspace from "./AdminWorkspace";
import ParentWorkspace from "./ParentWorkspace";
import "./App.css";

function readSavedSession() {
    try {
        const saved = sessionStorage.getItem("sst_session");
        if (!saved) return null;

        const session = JSON.parse(saved);
        const tokenPayload = session.token?.split(".")[1];
        const base64Payload = tokenPayload
            ? tokenPayload.replace(/-/g, "+").replace(/_/g, "/")
            : "";
        const paddedPayload = base64Payload
            ? base64Payload.padEnd(Math.ceil(base64Payload.length / 4) * 4, "=")
            : "";
        const tokenExpiry = paddedPayload
            ? JSON.parse(atob(paddedPayload)).exp * 1000
            : null;
        const expiresAt = session.expiresAt || tokenExpiry;

        if (!expiresAt || expiresAt <= Date.now()) {
            sessionStorage.removeItem("sst_session");
            return null;
        }

        return { ...session, expiresAt };
    } catch {
        sessionStorage.removeItem("sst_session");
        return null;
    }
}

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

function LoginScreen({ onLogin }) {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState("");

    async function handleSubmit(event) {
        event.preventDefault();
        setError("");
        setBusy(true);

        try {
            await onLogin(email, password);
        } catch (requestError) {
            setError(requestError.message);
        } finally {
            setBusy(false);
        }
    }

    return (
        <main className="login-page">
            <section className="login-panel">
                <div className="brand-mark">ST</div>
                <p className="eyebrow">SMARTSCHOOL TRANSIT</p>
                <h1>Welcome back</h1>
                <p className="muted">
                    Sign in to access your school transport workspace.
                </p>

                <form onSubmit={handleSubmit} className="login-form">
                    <label htmlFor="email">Email address</label>
                    <input
                        id="email"
                        type="email"
                        autoComplete="username"
                        value={email}
                        onChange={(event) => setEmail(event.target.value)}
                        placeholder="Enter your email"
                        required
                    />

                    <label htmlFor="password">Password</label>
                    <input
                        id="password"
                        type="password"
                        autoComplete="current-password"
                        value={password}
                        onChange={(event) => setPassword(event.target.value)}
                        placeholder="Enter your password"
                        required
                    />

                    {error && <div className="alert error">{error}</div>}

                    <button className="primary-button" disabled={busy}>
                        {busy ? "Signing in..." : "Sign in"}
                    </button>
                </form>

                <p className="login-footnote">
                    Secure access for authorised school transport and family accounts.
                </p>
            </section>
        </main>
    );
}

function StatusPill({ state }) {
    const value = (state || "unknown").toLowerCase();

    return (
        <span className={`status-pill status-${value}`}>
            {value.replaceAll("_", " ")}
        </span>
    );
}

function TripCard({ trip, selected, onSelect }) {
    return (
        <button
            type="button"
            className={`trip-card ${selected ? "selected" : ""}`}
            onClick={onSelect}
        >
            <div className="trip-card-top">
                <span className="trip-number">Trip #{trip.id}</span>
                <StatusPill state={trip.state} />
            </div>

            <p className="trip-date">{formatDate(trip.trip_date)}</p>

            <div className="trip-card-meta">
                <span>Route #{trip.route_id}</span>
                <span>Vehicle #{trip.vehicle_id}</span>
            </div>
        </button>
    );
}

function TripDetails({
    trip,
    details,
    onRefresh,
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
    const [incidentType, setIncidentType] = useState("vehicle_breakdown");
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
                                onReportIncident(incidentType);
                            }}
                        >
                            <label htmlFor="incident-type">Incident type</label>
                            <input
                                id="incident-type"
                                type="text"
                                maxLength={20}
                                value={incidentType}
                                onChange={event => setIncidentType(event.target.value)}
                                required
                            />
                            <button type="submit" className="secondary-button" disabled={busy || !incidentType.trim()}>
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

            {trip.state === "completed" && (
                <div className="alert success">
                    This trip has been completed.
                </div>
            )}

            <div className="panel-footer">
                <button className="text-button" onClick={onRefresh} disabled={busy}>
                    Refresh trip details
                </button>
            </div>
        </section>
    );
}

function App() {
    const [session, setSession] = useState(readSavedSession);
    const [sessionWarning, setSessionWarning] = useState(false);
    const [trips, setTrips] = useState([]);
    const [selectedTrip, setSelectedTrip] = useState(null);
    const [details, setDetails] = useState(null);
    const [loadingTrips, setLoadingTrips] = useState(false);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState("");
    const [inspectionRecorded, setInspectionRecorded] = useState(false);

    const [tracking, setTracking] = useState(false);
    const [gpsStatus, setGpsStatus] = useState("GPS sharing is off.");
    const [gpsError, setGpsError] = useState("");
    const [gpsLocation, setGpsLocation] = useState(null);

    const watchIdRef = useRef(null);
    const lastSentAtRef = useRef(0);
    const sendingRef = useRef(false);

    const logout = useCallback(() => {
        setTracking(false);
        sessionStorage.removeItem("sst_session");
        setSession(null);
        setSessionWarning(false);
        setTrips([]);
        setSelectedTrip(null);
        setDetails(null);
        setGpsLocation(null);
        setGpsError("");
    }, []);

    useEffect(() => {
        if (!session?.expiresAt) return undefined;

        const warningDelay = Math.max(0, session.expiresAt - Date.now() - 5 * 60 * 1000);
        const expiryDelay = Math.max(0, session.expiresAt - Date.now());
        const warningTimer = window.setTimeout(() => setSessionWarning(true), warningDelay);
        const expiryTimer = window.setTimeout(() => logout(), expiryDelay);

        return () => {
            window.clearTimeout(warningTimer);
            window.clearTimeout(expiryTimer);
        };
    }, [session?.expiresAt, logout]);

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

    async function login(email, password) {
        const data = await apiRequest("/auth/login", null, {
            method: "POST",
            body: JSON.stringify({ email, password }),
        });

        const newSession = {
            token: data.token,
            user: data.user,
            expiresAt: Date.now() + 60 * 60 * 1000,
        };

        sessionStorage.setItem("sst_session", JSON.stringify(newSession));
        setSession(newSession);
        setError("");
    }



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

    async function openTrip(trip) {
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
    }

    async function refreshDetails() {
        if (!selectedTrip || !session) return;

        try {
            const data = await apiRequest(
                `/trips/${selectedTrip.id}`,
                session.token
            );

            setDetails(data);
            setSelectedTrip(data.trip);

            await loadTrips(session.token);
        } catch (requestError) {
            setError(requestError.message);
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

    async function reportIncident(incidentTypeValue) {
        if (!selectedTrip || !incidentTypeValue.trim()) return;

        setBusy(true);
        setError("");

        try {
            await apiRequest(
                `/trips/${selectedTrip.id}/incidents`,
                session.token,
                { method: "POST", body: JSON.stringify({ incident_type: incidentTypeValue.trim() }) }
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

    if (!session) {
        return <LoginScreen onLogin={login} />;
    }

    const isDriver = session.user?.role === "Driver";
    const isParentGuardian = session.user?.role === "Parent/Guardian";

    const isAdministrator = [
        "System Administrator",
        "Transport Administrator",
    ].includes(session.user?.role);

    if (isAdministrator) {
        return (
            <AdminWorkspace
                session={session}
                onLogout={logout}
                sessionWarning={sessionWarning}
            />
        );
    }

    if (isParentGuardian) {
        return (
            <ParentWorkspace
                session={session}
                onLogout={logout}
                sessionWarning={sessionWarning}
            />
        );
    }

    if (!isDriver) {
        return (
            <div className="login-page">
                <div className="login-panel">
                    <h1>Workspace not available yet</h1>
                    <p className="muted">
                        Your account is signed in, but its workspace has not
                        been implemented in this frontend milestone.
                    </p>
                    <button className="primary-button" onClick={logout}>
                        Sign out
                    </button>
                </div>
            </div>
        );
    }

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

                {!isDriver && (
                    <div className="alert info page-alert">
                        You are signed in as {session.user?.role}. The current
                        frontend milestone is focused on the driver workflow.
                        The administrator tracking dashboard has not yet been
                        implemented.
                    </div>
                )}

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
                                onRefresh={refreshDetails}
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

export default App;
