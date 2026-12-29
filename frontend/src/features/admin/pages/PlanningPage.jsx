export default function PlanningPage({ plans, handleGeneratePlan, isSystemAdmin, planningSchoolId, setPlanningSchoolId, planningDirection, setPlanningDirection, planningDate, setPlanningDate, planSaving, loadPlans, plansLoading, selectedPlan, loadPlanDetails, formatDate, handlePlanDecision, planningWarning, selectedRoutes, selectedDriverId, setSelectedDriverId, drivers, tripDate, setTripDate, tripSavingRoute, handleCreateTrip }) {
    return (
                    <section className="admin-panel">
                        <div className="section-heading">
                            <div>
                                <h2>Generate and review transport plans</h2>
                                <p className="muted">
                                    Generate pickup routes from active students, pickup points and available vehicle capacity. Longer estimated journeys remain eligible for transport and can be reviewed by the administrator.
                                </p>
                            </div>
                        </div>

                        <form className="admin-settings-form planning-form" onSubmit={handleGeneratePlan}>
                            <div className="settings-grid">
                                {isSystemAdmin && (
                                    <label className="settings-field">
                                        <span>School ID</span>
                                        <input
                                            type="number"
                                            min="1"
                                            value={planningSchoolId}
                                            onChange={(event) => setPlanningSchoolId(event.target.value)}
                                            required
                                        />
                                    </label>
                                )}

                                <label className="settings-field">
                                    <span>Transport direction</span>
                                    <select
                                        value={planningDirection}
                                        onChange={(event) => setPlanningDirection(event.target.value)}
                                    >
                                        <option value="AM">Morning pickup (AM)</option>
                                        <option value="PM">Evening drop-off (PM)</option>
                                    </select>
                                </label>

                                <label className="settings-field">
                                    <span>Effective date</span>
                                    <input
                                        type="date"
                                        value={planningDate}
                                        onChange={(event) => setPlanningDate(event.target.value)}
                                        required
                                    />
                                </label>
                            </div>

                            <div className="settings-actions">
                                <button className="primary-button" type="submit" disabled={planSaving}>
                                    {planSaving ? "Generating plan..." : "Generate transport plan"}
                                </button>
                                <button className="secondary-button" type="button" onClick={loadPlans} disabled={plansLoading}>
                                    {plansLoading ? "Refreshing..." : "Refresh plans"}
                                </button>
                            </div>
                        </form>

                        <div className="planning-layout">
                            <section className="planning-list">
                                <h3>Saved plans</h3>
                                {plansLoading ? (
                                    <p className="muted">Loading transport plans...</p>
                                ) : plans.length === 0 ? (
                                    <p className="muted">No plans found for this school.</p>
                                ) : (
                                    plans.map((plan) => (
                                        <button
                                            type="button"
                                            key={plan.id}
                                            className={`planning-plan-item ${selectedPlan?.id === plan.id ? "active" : ""}`}
                                            onClick={() => loadPlanDetails(plan.id)}
                                        >
                                            <strong>Plan #{plan.id}</strong>
                                            <span>{plan.direction || "—"} · {formatDate(plan.effective_from)}</span>
                                            <span className={`planning-status status-${String(plan.status || "draft").toLowerCase()}`}>
                                                {plan.status || "Unknown status"}
                                            </span>
                                        </button>
                                    ))
                                )}
                            </section>

                            <section className="planning-detail">
                                {!selectedPlan ? (
                                    <div className="planning-empty">
                                        <h3>Plan details</h3>
                                        <p className="muted">Generate a plan or select a saved plan to inspect its routes.</p>
                                    </div>
                                ) : (
                                    <>
                                        <div className="planning-detail-heading">
                                            <div>
                                                <h3>Plan #{selectedPlan.id}</h3>
                                                <p className="muted">
                                                    {selectedPlan.direction} · Effective {formatDate(selectedPlan.effective_from)}
                                                </p>
                                                <span className={`planning-status status-${String(selectedPlan.status || "draft").toLowerCase()}`}>
                                                    {selectedPlan.status || "Unknown status"}
                                                </span>
                                            </div>
                                            {selectedPlan.status === "draft" && (
                                                <div className="planning-actions">
                                                    <button
                                                        type="button"
                                                        className="primary-button"
                                                        onClick={() => handlePlanDecision("approve")}
                                                        disabled={planSaving}
                                                    >
                                                        Approve plan
                                                    </button>
                                                    <button
                                                        type="button"
                                                        className="secondary-button"
                                                        onClick={() => handlePlanDecision("reject")}
                                                        disabled={planSaving}
                                                    >
                                                        Reject
                                                    </button>
                                                </div>
                                            )}
                                        </div>

                                        {planningWarning && (
                                            <div className="planning-warning">
                                                <strong>Distance estimate notice</strong>
                                                <p>{planningWarning}</p>
                                            </div>
                                        )}

                                        {selectedRoutes.length === 0 ? (
                                            <p className="muted">This plan has no routes.</p>
                                        ) : (
                                            <div className="planning-routes">
                                                {selectedRoutes.map((route) => (
                                                    <article className="planning-route-card" key={route.id}>
                                                        <div className="planning-route-heading">
                                                            <h4>Route #{route.id}</h4>
                                                            <span>{route.seats_used ?? 0} seats used</span>
                                                        </div>

                                                        <div className="planning-route-stats">
                                                            <span>Vehicle ID: {route.vehicle_id ?? "Not assigned"}</span>
                                                            <span>Distance: {route.distance_km ?? "—"} km</span>
                                                            <span>Estimated time: {route.estimated_minutes ?? "—"} min</span>
                                                            <span>Fuel estimate: {route.estimated_fuel_l ?? "—"} L</span>
                                                        </div>

                                                        <h5>Pickup / drop-off stops</h5>
                                                        {!route.stops?.length ? (
                                                            <p className="muted">No stops on this route.</p>
                                                        ) : (
                                                            <ol className="planning-stop-list">
                                                                {route.stops.map((stop, index) => (
                                                                    <li key={stop.id || `${route.id}-${stop.student_id}-${index}`}>
                                                                        <strong>Stop {stop.sequence_number ?? index + 1}</strong>
                                                                        <span>Student ID: {stop.student_id ?? "—"}</span>
                                                                        <span>Planned time: {stop.planned_time || "—"}</span>
                                                                        <span>Ride estimate: {stop.planned_ride_minutes ?? "—"} min</span>
                                                                        {stop.exceeds_ride_limit && (
                                                                            <em className="planning-ride-warning">Above preferred journey-time target — review recommended</em>
                                                                        )}
                                                                    </li>
                                                                ))}
                                                            </ol>
                                                        )}

                                                        {selectedPlan.status === "approved" && !isSystemAdmin && (
                                                            <div className="planning-trip-form">
                                                                <h5>Create trip for this route</h5>
                                                                <div className="settings-grid">
                                                                    <label className="settings-field">
                                                                        <span>Driver</span>
                                                                        <select
                                                                            value={selectedDriverId}
                                                                            onChange={(event) => setSelectedDriverId(event.target.value)}
                                                                            required
                                                                        >
                                                                            <option value="">Select a driver</option>
                                                                            {drivers.map((driver) => (
                                                                                <option key={driver.id} value={driver.id}>
                                                                                    Driver #{driver.id} · {driver.licence_number || "No licence number"}
                                                                                </option>
                                                                            ))}
                                                                        </select>
                                                                    </label>
                                                                    <label className="settings-field">
                                                                        <span>Trip date</span>
                                                                        <input
                                                                            type="date"
                                                                            value={tripDate}
                                                                            onChange={(event) => setTripDate(event.target.value)}
                                                                            required
                                                                        />
                                                                    </label>
                                                                </div>
                                                                <button
                                                                    type="button"
                                                                    className="primary-button"
                                                                    disabled={tripSavingRoute === route.id || !route.vehicle_id}
                                                                    onClick={() => handleCreateTrip(route)}
                                                                >
                                                                    {tripSavingRoute === route.id ? "Creating trip..." : "Create trip"}
                                                                </button>
                                                                {!route.vehicle_id && (
                                                                    <p className="muted">This route has no assigned vehicle, so a trip cannot be created.</p>
                                                                )}
                                                            </div>
                                                        )}
                                                    </article>
                                                ))}
                                            </div>
                                        )}

                                        {isSystemAdmin && selectedPlan.status === "approved" && (
                                            <p className="muted">
                                                Trip assignment is handled by the Transport Administrator for the selected school.
                                            </p>
                                        )}
                                    </>
                                )}
                            </section>
                        </div>
                    </section>
    );
}
