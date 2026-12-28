import React from "react";

export default function DashboardPage({ dashboardSummary, dashboardLoading, loadDashboard, isSystemAdmin }) {
    return (
                    <section className="admin-panel dashboard-panel">
                        <div className="section-heading">
                            <div>
                                <p className="eyebrow">OVERVIEW</p>
                                <h2>School transport at a glance</h2>
                                <p className="muted">
                                    Live totals from the records your account is authorised to access.
                                </p>
                            </div>
                            <button
                                type="button"
                                className="secondary-button"
                                onClick={loadDashboard}
                                disabled={dashboardLoading}
                            >
                                {dashboardLoading ? "Refreshing..." : "Refresh overview"}
                            </button>
                        </div>

                        {dashboardLoading ? (
                            <p className="empty-state">Loading transport overview...</p>
                        ) : dashboardSummary ? (
                            <div className="dashboard-summary-grid">
                                <article className="dashboard-summary-card">
                                    <span>Students</span>
                                    <strong>{dashboardSummary.students}</strong>
                                    <small>Student records</small>
                                </article>
                                <article className="dashboard-summary-card">
                                    <span>Vehicles</span>
                                    <strong>{dashboardSummary.vehicles}</strong>
                                    <small>Registered vehicles</small>
                                </article>
                                <article className="dashboard-summary-card">
                                    <span>Drivers</span>
                                    <strong>{dashboardSummary.drivers}</strong>
                                    <small>Driver profiles</small>
                                </article>
                                <article className="dashboard-summary-card">
                                    <span>Trips</span>
                                    <strong>{dashboardSummary.trips}</strong>
                                    <small>Recorded trips</small>
                                </article>
                                <article className="dashboard-summary-card dashboard-summary-highlight">
                                    <span>In-progress trips</span>
                                    <strong>{dashboardSummary.activeTrips}</strong>
                                    <small>Trips currently marked in progress</small>
                                </article>
                            </div>
                        ) : (
                            <p className="empty-state">
                                Overview data is unavailable. Refresh the page or check the API connection.
                            </p>
                        )}

                        <p className="muted small-text dashboard-scope-note">
                            {isSystemAdmin
                                ? "These totals include records across schools that the System Administrator can access."
                                : "These totals are restricted to your assigned school."}
                        </p>
                    </section>
    );
}
