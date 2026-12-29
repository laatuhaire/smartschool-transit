import { useCallback, useEffect, useState } from "react";
import { apiRequest } from "./services/api";
import PracticeJourneyPanel from "./features/practice/PracticeJourneyPanel";
import "./ParentWorkspace.css";

const emptyPickupForm = () => ({ label: "", latitude: "", longitude: "" });

function formatCoordinate(value) {
    if (value === null || value === undefined || value === "") return "Unavailable";
    const coordinate = Number(value);
    return Number.isFinite(coordinate) ? coordinate.toFixed(5) : "Unavailable";
}

function formatJourneyDate(value) {
    if (!value) return "Not recorded";
    const date = new Date(`${value}T00:00:00`);
    return Number.isNaN(date.getTime()) ? "Not recorded" : date.toLocaleDateString();
}

function formatJourneyDateTime(value) {
    if (!value) return "Not recorded";
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? "Not recorded" : date.toLocaleString();
}

function StudentCard({ link, sessionToken, onSaved, setNotice, setError }) {
    const student = link?.student;
    const [form, setForm] = useState(emptyPickupForm);
    const [editingPointId, setEditingPointId] = useState(null);
    const [saving, setSaving] = useState(false);
    const [locating, setLocating] = useState(false);

    if (!student) return null;

    const pickupPoints = (student.pickupPoints || []).filter(point => point.is_active === true);

    function beginEdit(point) {
        setEditingPointId(point.id);
        setForm({
            label: point.label || "",
            latitude: String(point.latitude ?? ""),
            longitude: String(point.longitude ?? "")
        });
        setNotice("");
        setError("");
    }

    function captureLocation() {
        setError("");
        setNotice("");
        if (!navigator.geolocation) {
            setError("This browser does not support location capture.");
            return;
        }
        setLocating(true);
        navigator.geolocation.getCurrentPosition(
            position => {
                setForm(current => ({
                    ...current,
                    latitude: String(position.coords.latitude),
                    longitude: String(position.coords.longitude)
                }));
                setLocating(false);
                setNotice("Your current location was captured. Confirm that this is the correct student pickup point before saving.");
            },
            locationError => {
                setLocating(false);
                setError(locationError.code === locationError.PERMISSION_DENIED
                    ? "Location permission was denied. Allow location access or enter the coordinates manually."
                    : "The browser could not obtain your location. You can enter coordinates manually.");
            },
            { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 }
        );
    }

    async function submitPickup(event) {
        event.preventDefault();
        setNotice("");
        setError("");

        const latitude = Number(form.latitude);
        const longitude = Number(form.longitude);
        if (!form.label.trim() || form.latitude === "" || form.longitude === "" ||
            !Number.isFinite(latitude) || latitude < -90 || latitude > 90 ||
            !Number.isFinite(longitude) || longitude < -180 || longitude > 180) {
            setError("Enter a location description and valid latitude and longitude.");
            return;
        }

        setSaving(true);
        try {
            const isEditing = Boolean(editingPointId);
            const path = isEditing
                ? `/guardian/me/students/${student.id}/pickup-points/${editingPointId}`
                : `/guardian/me/students/${student.id}/pickup-points`;
            const result = await apiRequest(path, sessionToken, {
                method: isEditing ? "PATCH" : "POST",
                body: JSON.stringify({ label: form.label.trim(), latitude, longitude })
            });
            setNotice(result.message || "Pickup location saved. The school can now review it for transport planning.");
            setForm(emptyPickupForm());
            setEditingPointId(null);
            await onSaved();
        } catch (requestError) {
            setError(requestError.message);
        } finally {
            setSaving(false);
        }
    }

    return (
        <article className="parent-student-card">
            <div className="parent-student-heading">
                <div>
                    <p className="parent-card-eyebrow">LINKED STUDENT</p>
                    <h2>{student.full_name}</h2>
                    <p className="parent-relationship">
                        {link.relationship || "Guardian"}{link.is_primary ? " · Primary guardian" : ""}
                    </p>
                </div>
                <span className="parent-status-pill">{student.status || "Status unavailable"}</span>
            </div>

            <dl className="parent-student-facts">
                <div><dt>Class</dt><dd>{student.class_name || "Not recorded"}</dd></div>
                <div><dt>Age group</dt><dd>{student.age_group || "Not recorded"}</dd></div>
                <div><dt>Ride-time limit</dt><dd>{Number.isFinite(Number(student.ride_limit_minutes)) ? `${student.ride_limit_minutes} minutes` : "Not recorded"}</dd></div>
            </dl>

            <section className="parent-journey-section">
                <div className="parent-journey-heading">
                    <h3>Journey progress</h3>
                    {link.journey && (
                        <span className="parent-journey-status">
                            {link.journey.status_label}
                        </span>
                    )}
                </div>
                {link.journey ? (
                    <>
                        <p className="parent-journey-direction">
                            {link.journey.direction === "AM" ? "Morning pickup" : "Evening drop-off"}
                            {" · "}{formatJourneyDate(link.journey.trip_date)}
                        </p>
                        {link.journey.student_event === "absent" && link.journey.student_event_reason && (
                            <p className="parent-journey-detail">Pickup outcome: {link.journey.student_event_reason}</p>
                        )}
                        {link.journey.planned_stop_time && (
                            <p className="parent-journey-detail">
                                Planned stop: {String(link.journey.planned_stop_time).slice(0, 5)}
                            </p>
                        )}
                        {link.journey.last_event_at && (
                            <p className="parent-journey-detail">
                                Last student update: {formatJourneyDateTime(link.journey.last_event_at)}
                            </p>
                        )}
                        {(link.journey.service_notices || []).map((notice, index) => (
                            <div className="parent-journey-detail" role="status" key={`${notice.reported_at || "notice"}-${index}`}>
                                <strong>{String(notice.incident_type || "Journey update").replaceAll("_", " ")}</strong>
                                <p>{notice.message}</p>
                                {notice.estimated_delay_minutes != null && (
                                    <p>Estimated delay: {notice.estimated_delay_minutes} minutes. This is an operational estimate and may change.</p>
                                )}
                            </div>
                        ))}
                        {link.journey.completed_at && link.journey.trip_state === "completed" && (
                            <p className="parent-journey-detail">
                                Journey completed: {formatJourneyDateTime(link.journey.completed_at)}
                            </p>
                        )}
                    </>
                ) : (
                    <p className="parent-muted">No trip has been scheduled for this student yet.</p>
                )}
            </section>

            <section className="parent-pickup-section">
                <div className="parent-pickup-heading">
                    <h3>Pickup location</h3>
                    <span>For {student.full_name}</span>
                </div>
                {pickupPoints.length === 0 ? (
                    <p className="parent-muted">No active pickup location has been submitted for this student yet.</p>
                ) : (
                    <ul className="parent-pickup-list">
                        {pickupPoints.map(point => (
                            <li key={point.id}>
                                <div>
                                    <strong>{point.label}</strong>
                                    <span>{formatCoordinate(point.latitude)}, {formatCoordinate(point.longitude)}</span>
                                </div>
                                <button type="button" className="parent-edit-location" onClick={() => beginEdit(point)}>Edit</button>
                            </li>
                        ))}
                    </ul>
                )}

                <h4>{editingPointId ? "Update pickup location" : "Submit pickup location"}</h4>
                <form className="parent-location-form" onSubmit={submitPickup}>
                    <label>
                        <span>Location name or description</span>
                        <input value={form.label} onChange={event => setForm(current => ({ ...current, label: event.target.value }))} placeholder="e.g. Home gate, estate entrance, nearby landmark" required />
                    </label>
                    <div className="parent-coordinate-grid">
                        <label>
                            <span>Latitude</span>
                            <input type="number" step="any" min="-90" max="90" value={form.latitude} onChange={event => setForm(current => ({ ...current, latitude: event.target.value }))} required />
                        </label>
                        <label>
                            <span>Longitude</span>
                            <input type="number" step="any" min="-180" max="180" value={form.longitude} onChange={event => setForm(current => ({ ...current, longitude: event.target.value }))} required />
                        </label>
                    </div>
                    <div className="parent-location-actions">
                        <button type="button" className="parent-location-secondary" onClick={captureLocation} disabled={locating}>{locating ? "Getting location..." : "Use my current location"}</button>
                        {editingPointId && <button type="button" className="parent-location-secondary" onClick={() => { setEditingPointId(null); setForm(emptyPickupForm()); }}>Cancel edit</button>}
                        <button type="submit" className="parent-location-submit" disabled={saving}>{saving ? "Saving..." : editingPointId ? "Update location" : "Submit pickup location"}</button>
                    </div>
                    <p className="parent-location-help">Your submitted location is linked only to this child. Check the map position before submitting. The school transport team uses approved pickup points for planning.</p>
                </form>
            </section>
        </article>
    );
}

export default function ParentWorkspace({ session, onLogout, sessionWarning = false }) {
    const [students, setStudents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [notice, setNotice] = useState("");
    const [schoolLocation, setSchoolLocation] = useState(null);

    const loadStudents = useCallback(async (showSpinner = false) => {
        if (showSpinner) setLoading(true);
        try {
            const result = await apiRequest("/guardian/me/students", session.token);
            if (!result.success || !Array.isArray(result.data)) {
                throw new Error("The linked student information could not be read.");
            }
            setStudents(result.data);
            setError("");
        } catch (requestError) {
            setError(requestError.message);
        } finally {
            setLoading(false);
        }
    }, [session.token]);

    useEffect(() => {
        const schoolId = session.user?.school_id;
        if (!schoolId) return undefined;
        let cancelled = false;
        apiRequest(`/schools/${schoolId}`, session.token)
            .then(result => { if (!cancelled) setSchoolLocation(result.data || null); })
            .catch(() => { if (!cancelled) setSchoolLocation(null); });
        return () => { cancelled = true; };
    }, [session?.user?.school_id, session?.token]);

    useEffect(() => {
        queueMicrotask(() => { void loadStudents(); });
    }, [loadStudents]);

    useEffect(() => {
        const refreshId = window.setInterval(() => {
            void loadStudents(false);
        }, 15000);

        return () => window.clearInterval(refreshId);
    }, [loadStudents]);

    return (
        <div className="parent-workspace">
            <header className="parent-header">
                <div className="parent-brand">
                    <div className="parent-brand-mark">ST</div>
                    <div><strong>SmartSchool Transit</strong><span>Family workspace</span></div>
                </div>
                <div className="parent-account">
                    <div><strong>{session.user?.full_name || "Parent/Guardian"}</strong><span>Parent / Guardian</span></div>
                    <button type="button" onClick={onLogout}>Sign out</button>
                </div>
            </header>

            <main className="parent-main">
                {sessionWarning && <div className="parent-alert" role="status"><p>Your session will expire in about five minutes. Save your work and sign in again when convenient.</p></div>}
                <section className="parent-welcome">
                    <p className="parent-card-eyebrow">FAMILY TRANSPORT</p>
                    <h1>Your linked students</h1>
                    <p>Follow your children's trip progress and submit or update the locations where they should be picked up.</p>
                </section>

                <PracticeJourneyPanel role={session.user?.role} schoolLocation={schoolLocation} />

                <div className="parent-section-heading">
                    <div><h2>My students</h2><p>Only students linked to your authenticated guardian account are shown here.</p></div>
                    <button type="button" className="parent-refresh-button" onClick={() => loadStudents(true)} disabled={loading}>{loading ? "Refreshing..." : "Refresh"}</button>
                </div>

                {notice && <div className="parent-success" role="status">{notice}</div>}
                {error && <div className="parent-alert" role="alert"><p>{error}</p><button type="button" onClick={() => loadStudents(true)}>Try again</button></div>}

                {loading ? (
                    <p className="parent-empty-state" role="status">Loading your linked students...</p>
                ) : error && students.length === 0 ? (
                    <p className="parent-empty-state">We could not load your linked students. Try again or sign in again if your session expired.</p>
                ) : students.length === 0 ? (
                    <section className="parent-empty-state"><h2>No linked students yet</h2><p>Contact your school's transport administrator to check the guardian relationship.</p></section>
                ) : (
                    <div className="parent-student-grid">
                        {students.map((link, index) => (
                            <StudentCard
                                key={link.student?.id ?? `${link.relationship}-${index}`}
                                link={link}
                                sessionToken={session.token}
                                onSaved={() => loadStudents(false)}
                                setNotice={setNotice}
                                setError={setError}
                            />
                        ))}
                    </div>
                )}

                <aside className="parent-information-note">
                    <strong>Pickup location review</strong>
                    <p>Locations submitted by guardians are saved against their linked child. Confirm the coordinates carefully. The school's transport administrator can review these locations before using them in a transport plan. GPS coordinates are captured only when you choose to use your current location.</p>
                </aside>
            </main>
        </div>
    );
}
