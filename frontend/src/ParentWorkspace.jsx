import { useCallback, useEffect, useState } from "react";
import { apiRequest } from "./services/api";
import "./ParentWorkspace.css";

function formatCoordinate(value) {
    if (value === null || value === undefined || value === "") {
        return "Unavailable";
    }

    const coordinate = Number(value);
    return Number.isFinite(coordinate) ? coordinate.toFixed(5) : "Unavailable";
}

function StudentCard({ link }) {
    const student = link?.student;

    if (!student) return null;

    const pickupPoints = (student.pickupPoints || []).filter(
        point => point.is_active === true
    );

    return (
        <article className="parent-student-card">
            <div className="parent-student-heading">
                <div>
                    <p className="parent-card-eyebrow">LINKED STUDENT</p>
                    <h2>{student.full_name}</h2>
                    <p className="parent-relationship">
                        {link.relationship || "Guardian"}
                        {link.is_primary ? " · Primary guardian" : ""}
                    </p>
                </div>
                <span className="parent-status-pill">
                    {student.status || "Status unavailable"}
                </span>
            </div>

            <dl className="parent-student-facts">
                <div>
                    <dt>Class</dt>
                    <dd>{student.class_name || "Not recorded"}</dd>
                </div>
                <div>
                    <dt>Age group</dt>
                    <dd>{student.age_group || "Not recorded"}</dd>
                </div>
                <div>
                    <dt>Ride-time limit</dt>
                    <dd>
                        {Number.isFinite(Number(student.ride_limit_minutes))
                            ? `${student.ride_limit_minutes} minutes`
                            : "Not recorded"}
                    </dd>
                </div>
            </dl>

            <section className="parent-pickup-section">
                <h3>Registered pickup points</h3>
                {pickupPoints.length === 0 ? (
                    <p className="parent-muted">
                        No active pickup point is currently recorded for this student.
                        Please contact the school's transport administrator if this is unexpected.
                    </p>
                ) : (
                    <ul className="parent-pickup-list">
                        {pickupPoints.map(point => (
                            <li key={point.id}>
                                <strong>{point.label}</strong>
                                <span>
                                    {formatCoordinate(point.latitude)},{" "}
                                    {formatCoordinate(point.longitude)}
                                </span>
                            </li>
                        ))}
                    </ul>
                )}
            </section>
        </article>
    );
}

export default function ParentWorkspace({ session, onLogout, sessionWarning = false }) {
    const [students, setStudents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const loadStudents = useCallback(async (showSpinner = false) => {
        if (showSpinner) setLoading(true);

        try {
            const result = await apiRequest(
                "/guardian/me/students",
                session.token
            );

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
        queueMicrotask(() => {
            void loadStudents();
        });
    }, [loadStudents]);

    return (
        <div className="parent-workspace">
            <header className="parent-header">
                <div className="parent-brand">
                    <div className="parent-brand-mark">ST</div>
                    <div>
                        <strong>SmartSchool Transit</strong>
                        <span>Family workspace</span>
                    </div>
                </div>
                <div className="parent-account">
                    <div>
                        <strong>{session.user?.full_name || "Parent/Guardian"}</strong>
                        <span>Parent / Guardian</span>
                    </div>
                    <button type="button" onClick={onLogout}>
                        Sign out
                    </button>
                </div>
            </header>

            <main className="parent-main">
                {sessionWarning && <div className="parent-alert" role="status"><p>Your session will expire in about five minutes. Save your work and sign in again when convenient.</p></div>}
                <section className="parent-welcome">
                    <p className="parent-card-eyebrow">FAMILY TRANSPORT</p>
                    <h1>Your linked students</h1>
                    <p>
                        View the student and pickup-point information the school
                        has linked to your guardian account.
                    </p>
                </section>

                <div className="parent-section-heading">
                    <div>
                        <h2>My students</h2>
                        <p>
                            This list is loaded from your authenticated guardian
                            profile. You cannot browse other families' records.
                        </p>
                    </div>
                    <button
                        type="button"
                        className="parent-refresh-button"
                        onClick={() => loadStudents(true)}
                        disabled={loading}
                    >
                        {loading ? "Refreshing..." : "Refresh"}
                    </button>
                </div>

                {error && (
                    <div className="parent-alert" role="alert">
                        <p>{error}</p>
                        <button type="button" onClick={() => loadStudents(true)}>
                            Try again
                        </button>
                    </div>
                )}

                {loading ? (
                    <p className="parent-empty-state" role="status">
                        Loading your linked students...
                    </p>
                ) : error && students.length === 0 ? (
                    <p className="parent-empty-state">
                        We could not load your linked students. Use Try again
                        above or sign out and sign in again if your session expired.
                    </p>
                ) : students.length === 0 ? (
                    <section className="parent-empty-state">
                        <h2>No linked students yet</h2>
                        <p>
                            No students are currently linked to this guardian
                            account. Please contact your school's transport
                            administrator to check the guardian relationship.
                        </p>
                    </section>
                ) : (
                    <div className="parent-student-grid">
                        {students.map((link, index) => (
                            <StudentCard
                                key={link.student?.id ?? `${link.relationship}-${index}`}
                                link={link}
                            />
                        ))}
                    </div>
                )}

                <aside className="parent-information-note">
                    <strong>Transport updates</strong>
                    <p>
                        This workspace currently shows linked student and
                        registered pickup-point information. Trip progress,
                        live maps and notifications are not exposed by the
                        current guardian API, so they are not displayed here.
                        Contact the school transport administrator for updates
                        that are not shown in this portal.
                    </p>
                </aside>
            </main>
        </div>
    );
}
