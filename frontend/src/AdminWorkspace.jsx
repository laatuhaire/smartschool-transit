import { useCallback, useState } from "react";
import {
    driverFields,
    emptyGuardian,
    emptyPickupPoint,
    emptySettings,
    emptyStaff,
    emptyStudent,
    emptyVehicle,
    formatDate,
    settingFields,
    vehicleFields,
} from "./features/admin/adminConfig";
import useAdminData from "./features/admin/useAdminData";
import useAdminForms from "./features/admin/useAdminForms";
import DashboardPage from "./features/admin/pages/DashboardPage";
import SettingsPage from "./features/admin/pages/SettingsPage";
import VehicleManagementPage from "./features/admin/pages/VehicleManagementPage";
import DriversPage from "./features/admin/pages/DriversPage";
import StudentsPage from "./features/admin/pages/StudentsPage";
import PlanningPage from "./features/admin/pages/PlanningPage";
import TrackingPage from "./features/admin/pages/TrackingPage";
import AccessRequestsPage from "./features/admin/pages/AccessRequestsPage";
import StaffAccountPage from "./features/admin/pages/StaffAccountPage";

export default function AdminWorkspace({ session, onLogout, sessionWarning = false }) {
    const schoolId = session.user?.school_id;
    const isSystemAdmin = session.user?.role === "System Administrator";

    const [activePage, setActivePage] = useState("dashboard");
    const [dashboardSummary, setDashboardSummary] = useState(null);
    const [dashboardLoading, setDashboardLoading] = useState(true);

    const [settings, setSettings] = useState(emptySettings);
    const [settingsLoading, setSettingsLoading] = useState(false);
    const [settingsSaving, setSettingsSaving] = useState(false);
    const [settingsExist, setSettingsExist] = useState(false);

    const [vehicles, setVehicles] = useState([]);
    const [vehiclesLoading, setVehiclesLoading] = useState(false);
    const [vehicleForm, setVehicleForm] = useState(emptyVehicle);
    const [editingVehicle, setEditingVehicle] = useState(null);
    const [vehicleSaving, setVehicleSaving] = useState(false);

    const [drivers, setDrivers] = useState([]);
    const [driversLoading, setDriversLoading] = useState(false);
    const [editingDriver, setEditingDriver] = useState(null);
    const [driverForm, setDriverForm] = useState({
        licence_number: "",
        licence_expiry: "",
        verification_status: "",
    });
    const [driverSaving, setDriverSaving] = useState(false);

    const [staffForm, setStaffForm] = useState(emptyStaff);
    const [staffSaving, setStaffSaving] = useState(false);
    const [createdAccount, setCreatedAccount] = useState(null);
    const [pendingAccounts, setPendingAccounts] = useState([]);
    const [pendingAccountsLoading, setPendingAccountsLoading] = useState(false);
    const [approvingAccountId, setApprovingAccountId] = useState(null);

    // STUDENT MANAGEMENT STATE
    const [students, setStudents] = useState([]);
    const [studentsLoading, setStudentsLoading] = useState(false);
    const [studentSaving, setStudentSaving] = useState(false);
    const [studentForm, setStudentForm] = useState(emptyStudent);
    const [editingStudent, setEditingStudent] = useState(null);
    const [studentPage, setStudentPage] = useState(1);
    const [studentPagination, setStudentPagination] = useState(null);
    // ROUTE PLANNING
    const [planningSchoolId, setPlanningSchoolId] = useState(String(schoolId || ""));
    const [planningDirection, setPlanningDirection] = useState("AM");
    const [planningDate, setPlanningDate] = useState(
        () => new Date(Date.now() - new Date().getTimezoneOffset() * 60000)
            .toISOString().slice(0, 10)
    );
    const [plans, setPlans] = useState([]);
    const [plansLoading, setPlansLoading] = useState(false);
    const [planSaving, setPlanSaving] = useState(false);
    const [selectedPlan, setSelectedPlan] = useState(null);
    const [selectedRoutes, setSelectedRoutes] = useState([]);
    const [planningWarning, setPlanningWarning] = useState("");
    const [selectedDriverId, setSelectedDriverId] = useState("");
    const [tripDate, setTripDate] = useState(
        () => new Date(Date.now() - new Date().getTimezoneOffset() * 60000)
            .toISOString().slice(0, 10)
    );
    const [tripSavingRoute, setTripSavingRoute] = useState(null);

    // ADMIN LIVE GPS MONITORING
    const [trackingTrips, setTrackingTrips] = useState([]);
    const [trackingLoading, setTrackingLoading] = useState(false);
    const [selectedTrackingTripId, setSelectedTrackingTripId] = useState("");
    const [trackingLocation, setTrackingLocation] = useState(null);
    const [trackingLocationLoading, setTrackingLocationLoading] = useState(false);
    const [trackingLocationError, setTrackingLocationError] = useState("");
    const [selectedTripDetails, setSelectedTripDetails] = useState(null);
    const [safetyConfirmationBusy, setSafetyConfirmationBusy] = useState(false);
    const [safetyConfirmationFeedback, setSafetyConfirmationFeedback] = useState("");

    const [selectedStudent, setSelectedStudent] = useState(null);
    const [guardians, setGuardians] = useState([]);
    const [guardiansLoading, setGuardiansLoading] = useState(false);
    const [guardianForm, setGuardianForm] = useState(emptyGuardian);
    const [guardianSaving, setGuardianSaving] = useState(false);

    const [pickupPoints, setPickupPoints] = useState([]);
    const [pickupPointsLoading, setPickupPointsLoading] = useState(false);
    const [pickupPointForm, setPickupPointForm] = useState(emptyPickupPoint);
    const [editingPickupPoint, setEditingPickupPoint] = useState(null);
    const [pickupPointSaving, setPickupPointSaving] = useState(false);
    const [locationLoading, setLocationLoading] = useState(false);

    const [error, setError] = useState("");
    const [message, setMessage] = useState("");

    const clearFeedback = useCallback(() => {
        setError("");
        setMessage("");
    }, []);

    const state = {
        isSystemAdmin,
        activePage,
        setActivePage,
        dashboardSummary,
        setDashboardSummary,
        dashboardLoading,
        setDashboardLoading,
        settings,
        setSettings,
        settingsLoading,
        setSettingsLoading,
        settingsSaving,
        setSettingsSaving,
        settingsExist,
        setSettingsExist,
        vehicles,
        setVehicles,
        vehiclesLoading,
        setVehiclesLoading,
        vehicleForm,
        setVehicleForm,
        editingVehicle,
        setEditingVehicle,
        vehicleSaving,
        setVehicleSaving,
        drivers,
        setDrivers,
        driversLoading,
        setDriversLoading,
        editingDriver,
        setEditingDriver,
        driverForm,
        setDriverForm,
        driverSaving,
        setDriverSaving,
        staffForm,
        setStaffForm,
        staffSaving,
        setStaffSaving,
        createdAccount,
        setCreatedAccount,
        pendingAccounts,
        setPendingAccounts,
        pendingAccountsLoading,
        setPendingAccountsLoading,
        approvingAccountId,
        setApprovingAccountId,
        students,
        setStudents,
        studentsLoading,
        setStudentsLoading,
        studentSaving,
        setStudentSaving,
        studentForm,
        setStudentForm,
        editingStudent,
        setEditingStudent,
        studentPage,
        setStudentPage,
        studentPagination,
        setStudentPagination,
        planningSchoolId,
        setPlanningSchoolId,
        planningDirection,
        setPlanningDirection,
        planningDate,
        setPlanningDate,
        plans,
        setPlans,
        plansLoading,
        setPlansLoading,
        planSaving,
        setPlanSaving,
        selectedPlan,
        setSelectedPlan,
        selectedRoutes,
        setSelectedRoutes,
        planningWarning,
        setPlanningWarning,
        selectedDriverId,
        setSelectedDriverId,
        tripDate,
        setTripDate,
        tripSavingRoute,
        setTripSavingRoute,
        trackingTrips,
        setTrackingTrips,
        trackingLoading,
        setTrackingLoading,
        selectedTrackingTripId,
        setSelectedTrackingTripId,
        trackingLocation,
        setTrackingLocation,
        trackingLocationLoading,
        setTrackingLocationLoading,
        trackingLocationError,
        setTrackingLocationError,
        selectedTripDetails,
        setSelectedTripDetails,
        safetyConfirmationBusy,
        setSafetyConfirmationBusy,
        safetyConfirmationFeedback,
        setSafetyConfirmationFeedback,
        selectedStudent,
        setSelectedStudent,
        guardians,
        setGuardians,
        guardiansLoading,
        setGuardiansLoading,
        guardianForm,
        setGuardianForm,
        guardianSaving,
        setGuardianSaving,
        pickupPoints,
        setPickupPoints,
        pickupPointsLoading,
        setPickupPointsLoading,
        pickupPointForm,
        setPickupPointForm,
        editingPickupPoint,
        setEditingPickupPoint,
        pickupPointSaving,
        setPickupPointSaving,
        locationLoading,
        setLocationLoading,
        error,
        setError,
        message,
        setMessage,
    };
    const data = useAdminData({ session, schoolId, isSystemAdmin, state, clearFeedback });
    const forms = useAdminForms({ session, schoolId, isSystemAdmin, state, data, clearFeedback });
    const {
        activePage,
        setActivePage,
        dashboardSummary,
        dashboardLoading,
        settings,
        settingsLoading,
        settingsSaving,
        settingsExist,
        vehicles,
        vehiclesLoading,
        vehicleForm,
        setVehicleForm,
        editingVehicle,
        vehicleSaving,
        drivers,
        driversLoading,
        editingDriver,
        setEditingDriver,
        driverForm,
        setDriverForm,
        driverSaving,
        staffForm,
        staffSaving,
        createdAccount,
        pendingAccounts,
        pendingAccountsLoading,
        approvingAccountId,
        students,
        studentsLoading,
        studentSaving,
        studentForm,
        setStudentForm,
        editingStudent,
        studentPage,
        setStudentPage,
        studentPagination,
        planningSchoolId,
        setPlanningSchoolId,
        planningDirection,
        setPlanningDirection,
        planningDate,
        setPlanningDate,
        plans,
        plansLoading,
        planSaving,
        selectedPlan,
        selectedRoutes,
        planningWarning,
        selectedDriverId,
        setSelectedDriverId,
        tripDate,
        setTripDate,
        tripSavingRoute,
        trackingTrips,
        trackingLoading,
        selectedTrackingTripId,
        setSelectedTrackingTripId,
        trackingLocation,
        setTrackingLocation,
        trackingLocationLoading,
        setTrackingLocationLoading,
        trackingLocationError,
        setTrackingLocationError,
        selectedTripDetails,
        setSelectedTripDetails,
        safetyConfirmationBusy,
        safetyConfirmationFeedback,
        setSafetyConfirmationFeedback,
        selectedStudent,
        setSelectedStudent,
        guardians,
        guardiansLoading,
        guardianForm,
        setGuardianForm,
        guardianSaving,
        pickupPoints,
        pickupPointsLoading,
        pickupPointForm,
        setPickupPointForm,
        editingPickupPoint,
        setEditingPickupPoint,
        pickupPointSaving,
        locationLoading,
        error,
        message,
    } = state;
    const {
        loadVehicles,
        loadPendingAccounts,
        approveAccount,
        loadDrivers,
        loadDashboard,
        loadStudents,
        loadPlans,
        loadPlanDetails,
        handleGeneratePlan,
        handlePlanDecision,
        handleCreateTrip,
        loadTrackingTrips,
        confirmSelectedTripSafety,
    } = data;
    const {
        handleSettingsChange,
        handleSettingsSubmit,
        startVehicleEdit,
        cancelVehicleEdit,
        handleVehicleSubmit,
        startDriverEdit,
        handleDriverSubmit,
        handleStaffChange,
        handleStaffSubmit,
        startStudentEdit,
        cancelStudentEdit,
        handleStudentSubmit,
        openStudentRecords,
        handleGuardianSubmit,
        unlinkGuardian,
        startPickupPointEdit,
        captureCurrentLocation,
        handlePickupPointSubmit,
    } = forms;

    const navigation = [
        { id: "dashboard", label: "Overview", icon: "▦" },
        { id: "settings", label: "School settings", icon: "⚙" },
        { id: "vehicles", label: "Vehicle management", icon: "▰" },
        { id: "drivers", label: "Driver profiles", icon: "♙" },
        { id: "students", label: "Student management", icon: "♧" },
        { id: "planning", label: "Route planning", icon: "⌖" },
        { id: "tracking", label: "Live tracking", icon: "◎" },
        ...(isSystemAdmin
            ? [
                { id: "staff", label: "Create staff account", icon: "＋" },
                { id: "access", label: "Access requests", icon: "✓" },
            ]
            : []),
    ];

    const pageTitles = {
        dashboard: "Transport overview",
        settings: "School settings",
        vehicles: "Vehicle management",
        drivers: "Driver profiles",
        students: "Student management",
        planning: "Route planning",
        tracking: "Live vehicle tracking",
        staff: "Create staff account",
        access: "Account access requests",
    };    return (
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

                <nav className="admin-navigation">
                    {navigation.map((item) => (
                        <button
                            type="button"
                            key={item.id}
                            className={`nav-item ${activePage === item.id ? "active" : ""}`}
                            onClick={() => {
                                setActivePage(item.id);
                                clearFeedback();
                            }}
                        >
                            <span className="nav-icon">{item.icon}</span>
                            {item.label}
                        </button>
                    ))}
                </nav>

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

                    <button className="logout-button" onClick={onLogout}>
                        Sign out
                    </button>
                </div>
            </aside>

            <main className="main-content">
                {sessionWarning && <div className="alert info page-alert">Your session will expire in about five minutes. Save your work and sign in again when convenient.</div>}
                <header className="topbar">
                    <div>
                        <p className="eyebrow">ADMINISTRATION</p>
                        <h1>{pageTitles[activePage]}</h1>
                    </div>
                    <div className="topbar-user">
                        <span className="connection-dot online" />
                        Signed in
                    </div>
                </header>

                {error && <div className="alert error admin-feedback">{error}</div>}
                {message && <div className="alert success admin-feedback">{message}</div>}

                {activePage === "dashboard" && (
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
                )}

                {activePage === "settings" && (
                    <section className="admin-panel">
                        <div className="section-heading">
                            <div>
                                <h2>Transport operating settings</h2>
                                <p className="muted">
                                    Configure the operating rules used when generating school transport plans.
                                </p>
                            </div>
                        </div>

                        {settingsLoading ? (
                            <p className="muted">Loading school settings...</p>
                        ) : (
                            <form className="admin-settings-form" onSubmit={handleSettingsSubmit}>
                                <div className="settings-grid">
                                    {settingFields.map((field) => (
                                        <Field
                                            key={field.name}
                                            field={field}
                                            value={settings[field.name]}
                                            onChange={handleSettingsChange}
                                        />
                                    ))}
                                </div>
                                <div className="settings-actions">
                                    <button className="primary-button" type="submit" disabled={settingsSaving}>
                                        {settingsSaving ? "Saving..." : settingsExist ? "Update settings" : "Save settings"}
                                    </button>
                                </div>
                            </form>
                        )}
                    </section>
                )}

                {activePage === "vehicles" && (
                    <section className="admin-panel">
                        <div className="section-heading">
                            <div>
                                <h2>{editingVehicle ? "Update vehicle" : "Register a vehicle"}</h2>
                                <p className="muted">
                                    Maintain the school's transport fleet and passenger capacity.
                                </p>
                            </div>
                        </div>

                        <form className="admin-settings-form" onSubmit={handleVehicleSubmit}>
                            <div className="settings-grid">
                                {vehicleFields.map((field) => (
                                    <Field
                                        key={field.name}
                                        field={field}
                                        value={vehicleForm[field.name]}
                                        onChange={(event) => setVehicleForm((current) => ({
                                            ...current,
                                            [event.target.name]: event.target.value,
                                        }))}
                                    />
                                ))}
                            </div>
                            <div className="settings-actions">
                                {editingVehicle && (
                                    <button type="button" className="secondary-button" onClick={cancelVehicleEdit}>
                                        Cancel
                                    </button>
                                )}
                                <button className="primary-button" type="submit" disabled={vehicleSaving}>
                                    {vehicleSaving ? "Saving..." : editingVehicle ? "Update vehicle" : "Register vehicle"}
                                </button>
                            </div>
                        </form>

                        <div className="admin-list-heading">
                            <h2>Registered vehicles</h2>
                            <button type="button" className="secondary-button" onClick={loadVehicles}>
                                Refresh
                            </button>
                        </div>

                        {vehiclesLoading ? (
                            <p className="muted">Loading vehicles...</p>
                        ) : vehicles.length === 0 ? (
                            <p className="muted">No vehicles were returned for this school.</p>
                        ) : (
                            <div className="admin-table-wrap">
                                <table className="admin-table">
                                    <thead>
                                        <tr>
                                            <th>Registration</th>
                                            <th>Name</th>
                                            <th>Seats</th>
                                            <th>Km/litre</th>
                                            <th>Status</th>
                                            <th>Action</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {vehicles.map((vehicle) => (
                                            <tr key={vehicle.id}>
                                                <td>{vehicle.plate_number}</td>
                                                <td>{vehicle.name || "—"}</td>
                                                <td>{vehicle.passenger_seats}</td>
                                                <td>{vehicle.km_per_litre}</td>
                                                <td>{vehicle.status}</td>
                                                <td>
                                                    <button
                                                        type="button"
                                                        className="table-action"
                                                        onClick={() => startVehicleEdit(vehicle)}
                                                    >
                                                        Edit
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </section>
                )}

                {activePage === "drivers" && (
                    <section className="admin-panel">
                        <div className="section-heading">
                            <div>
                                <h2>Driver profiles</h2>
                                <p className="muted">
                                    Review and update licence and verification details.
                                    Driver names are not included in the current driver-list API response.
                                </p>
                            </div>
                            <button type="button" className="secondary-button" onClick={loadDrivers}>
                                Refresh
                            </button>
                        </div>

                        {editingDriver && (
                            <form className="admin-settings-form admin-edit-form" onSubmit={handleDriverSubmit}>
                                <h3>Update driver profile #{editingDriver}</h3>
                                <div className="settings-grid">
                                    {driverFields.map((field) => (
                                        <Field
                                            key={field.name}
                                            field={field}
                                            value={driverForm[field.name]}
                                            onChange={(event) => setDriverForm((current) => ({
                                                ...current,
                                                [event.target.name]: event.target.value,
                                            }))}
                                        />
                                    ))}
                                </div>
                                <div className="settings-actions">
                                    <button type="button" className="secondary-button" onClick={() => setEditingDriver(null)}>
                                        Cancel
                                    </button>
                                    <button className="primary-button" type="submit" disabled={driverSaving}>
                                        {driverSaving ? "Saving..." : "Update profile"}
                                    </button>
                                </div>
                            </form>
                        )}

                        {driversLoading ? (
                            <p className="muted">Loading driver profiles...</p>
                        ) : drivers.length === 0 ? (
                            <p className="muted">No driver profiles were returned for this school.</p>
                        ) : (
                            <div className="admin-table-wrap">
                                <table className="admin-table">
                                    <thead>
                                        <tr>
                                            <th>Profile ID</th>
                                            <th>User ID</th>
                                            <th>Licence number</th>
                                            <th>Licence expiry</th>
                                            <th>Verification</th>
                                            <th>Action</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {drivers.map((driver) => (
                                            <tr key={driver.id}>
                                                <td>{driver.id}</td>
                                                <td>{driver.user_id}</td>
                                                <td>{driver.licence_number}</td>
                                                <td>{formatDate(driver.licence_expiry)}</td>
                                                <td>{driver.verification_status}</td>
                                                <td>
                                                    <button
                                                        type="button"
                                                        className="table-action"
                                                        onClick={() => startDriverEdit(driver)}
                                                    >
                                                        Edit
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </section>
                )}

                {activePage === "students" && (
                    <section className="admin-panel">
                        <div className="section-heading">
                            <div>
                                <h2>{editingStudent ? "Update student" : "Register a student"}</h2>
                                <p className="muted">
                                    Register students, maintain their guardian contacts and record their actual pickup locations.
                                </p>
                            </div>
                        </div>

                        <form className="admin-settings-form" onSubmit={handleStudentSubmit}>
                            <div className="settings-grid">
                                <label className="settings-field">
                                    <span>Student full name</span>
                                    <input
                                        value={studentForm.full_name}
                                        onChange={(event) => setStudentForm((current) => ({ ...current, full_name: event.target.value }))}
                                        required
                                    />
                                </label>
                                <label className="settings-field">
                                    <span>Class</span>
                                    <input
                                        value={studentForm.class_name}
                                        onChange={(event) => setStudentForm((current) => ({ ...current, class_name: event.target.value }))}
                                        required
                                    />
                                </label>
                                <label className="settings-field">
                                    <span>Age group</span>
                                    <input
                                        value={studentForm.age_group}
                                        onChange={(event) => setStudentForm((current) => ({ ...current, age_group: event.target.value }))}
                                        placeholder="Enter the school's age-group label"
                                        required
                                    />
                                </label>
                                <label className="settings-field">
                                    <span>Maximum ride time (minutes)</span>
                                    <input
                                        type="number"
                                        min="1"
                                        step="1"
                                        value={studentForm.ride_limit_minutes}
                                        onChange={(event) => setStudentForm((current) => ({ ...current, ride_limit_minutes: event.target.value }))}
                                        required
                                    />
                                </label>
                                <label className="settings-field">
                                    <span>Student status</span>
                                    <select
                                        value={studentForm.status}
                                        onChange={(event) => setStudentForm((current) => ({ ...current, status: event.target.value }))}
                                    >
                                        <option value="active">Active</option>
                                        <option value="inactive">Inactive</option>
                                    </select>
                                </label>
                            </div>
                            <div className="settings-actions">
                                {editingStudent && (
                                    <button type="button" className="secondary-button" onClick={cancelStudentEdit}>
                                        Cancel
                                    </button>
                                )}
                                <button className="primary-button" type="submit" disabled={studentSaving}>
                                    {studentSaving ? "Saving..." : editingStudent ? "Update student" : "Register student"}
                                </button>
                            </div>
                        </form>

                        <div className="admin-list-heading">
                            <h2>Registered students</h2>
                            <button type="button" className="secondary-button" onClick={() => loadStudents()}>
                                Refresh
                            </button>
                        </div>

                        {studentsLoading ? (
                            <p className="muted">Loading students...</p>
                        ) : students.length === 0 ? (
                            <p className="muted">No students were returned for this school.</p>
                        ) : (
                            <div className="admin-table-wrap">
                                <table className="admin-table">
                                    <thead>
                                        <tr>
                                            <th>Student</th>
                                            <th>Class</th>
                                            <th>Age group</th>
                                            <th>Ride limit</th>
                                            <th>Status</th>
                                            <th>Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {students.map((student) => (
                                            <tr key={student.id}>
                                                <td>{student.full_name}</td>
                                                <td>{student.class_name}</td>
                                                <td>{student.age_group}</td>
                                                <td>{student.ride_limit_minutes} min</td>
                                                <td>{student.status}</td>
                                                <td>
                                                    <button
                                                        type="button"
                                                        className="table-action"
                                                        onClick={() => startStudentEdit(student)}
                                                    >
                                                        Edit
                                                    </button>
                                                    <button
                                                        type="button"
                                                        className="table-action"
                                                        onClick={() => openStudentRecords(student)}
                                                    >
                                                        Guardians & pickup
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}

                        {studentPagination && (
                            <div className="admin-list-heading">
                                <span className="muted">
                                    Page {studentPagination.page} of {studentPagination.totalPages} · {studentPagination.total} students
                                </span>
                                <div className="settings-actions">
                                    <button
                                        type="button"
                                        className="secondary-button"
                                        disabled={studentPage <= 1 || studentsLoading}
                                        onClick={() => setStudentPage((current) => current - 1)}
                                    >
                                        Previous
                                    </button>
                                    <button
                                        type="button"
                                        className="secondary-button"
                                        disabled={studentPage >= studentPagination.totalPages || studentsLoading}
                                        onClick={() => setStudentPage((current) => current + 1)}
                                    >
                                        Next
                                    </button>
                                </div>
                            </div>
                        )}

                        {selectedStudent && (
                            <div className="student-records">
                                <div className="admin-list-heading">
                                    <div>
                                        <h2>{selectedStudent.full_name}</h2>
                                        <p className="muted">Guardian contacts and pickup points for this student.</p>
                                    </div>
                                    <button
                                        type="button"
                                        className="secondary-button"
                                        onClick={() => setSelectedStudent(null)}
                                    >
                                        Close
                                    </button>
                                </div>

                                <div className="student-record-grid">
                                    <section className="admin-edit-form">
                                        <h3>Guardians</h3>

                                        {guardiansLoading ? (
                                            <p className="muted">Loading guardians...</p>
                                        ) : guardians.length === 0 ? (
                                            <p className="muted">No guardians are linked to this student.</p>
                                        ) : (
                                            <div className="admin-table-wrap">
                                                <table className="admin-table">
                                                    <thead>
                                                        <tr>
                                                            <th>Name</th>
                                                            <th>Phone</th>
                                                            <th>Relationship</th>
                                                            <th>Primary</th>
                                                            <th>Action</th>
                                                        </tr>
                                                    </thead>
                                                    <tbody>
                                                        {guardians.map((link) => (
                                                            <tr key={`${link.student_id}-${link.guardian_id}`}>
                                                                <td>{link.Guardian?.full_name || "—"}</td>
                                                                <td>{link.Guardian?.phone || "—"}</td>
                                                                <td>{link.relationship}</td>
                                                                <td>{link.is_primary ? "Yes" : "No"}</td>
                                                                <td>
                                                                    <button
                                                                        type="button"
                                                                        className="table-action"
                                                                        onClick={() => unlinkGuardian(link.guardian_id)}
                                                                    >
                                                                        Unlink
                                                                    </button>
                                                                </td>
                                                            </tr>
                                                        ))}
                                                    </tbody>
                                                </table>
                                            </div>
                                        )}

                                        <h3 className="student-subheading">Add guardian</h3>
                                        <form className="admin-settings-form" onSubmit={handleGuardianSubmit}>
                                            <div className="settings-grid">
                                                <label className="settings-field">
                                                    <span>Guardian full name</span>
                                                    <input
                                                        value={guardianForm.full_name}
                                                        onChange={(event) => setGuardianForm((current) => ({ ...current, full_name: event.target.value }))}
                                                        required
                                                    />
                                                </label>
                                                <label className="settings-field">
                                                    <span>Phone number</span>
                                                    <input
                                                        type="tel"
                                                        value={guardianForm.phone}
                                                        onChange={(event) => setGuardianForm((current) => ({ ...current, phone: event.target.value }))}
                                                        required
                                                    />
                                                </label>
                                                <label className="settings-field">
                                                    <span>Relationship to student</span>
                                                    <input
                                                        value={guardianForm.relationship}
                                                        onChange={(event) => setGuardianForm((current) => ({ ...current, relationship: event.target.value }))}
                                                        placeholder="e.g. Parent, Aunt, Uncle"
                                                        required
                                                    />
                                                </label>
                                                <label className="settings-field student-checkbox">
                                                    <span>Primary guardian</span>
                                                    <input
                                                        type="checkbox"
                                                        checked={guardianForm.is_primary}
                                                        onChange={(event) => setGuardianForm((current) => ({ ...current, is_primary: event.target.checked }))}
                                                    />
                                                </label>
                                            </div>
                                            <div className="settings-actions">
                                                <button className="primary-button" type="submit" disabled={guardianSaving}>
                                                    {guardianSaving ? "Linking..." : "Create and link guardian"}
                                                </button>
                                            </div>
                                        </form>
                                    </section>

                                    <section className="admin-edit-form">
                                        <h3>Pickup points</h3>

                                        {pickupPointsLoading ? (
                                            <p className="muted">Loading pickup points...</p>
                                        ) : pickupPoints.length === 0 ? (
                                            <p className="muted">No pickup points have been recorded for this student.</p>
                                        ) : (
                                            <div className="admin-table-wrap">
                                                <table className="admin-table">
                                                    <thead>
                                                        <tr>
                                                            <th>Location label</th>
                                                            <th>Latitude</th>
                                                            <th>Longitude</th>
                                                            <th>Status</th>
                                                            <th>Action</th>
                                                        </tr>
                                                    </thead>
                                                    <tbody>
                                                        {pickupPoints.map((point) => (
                                                            <tr key={point.id}>
                                                                <td>{point.label}</td>
                                                                <td>{point.latitude}</td>
                                                                <td>{point.longitude}</td>
                                                                <td>{point.is_active ? "Active" : "Inactive"}</td>
                                                                <td>
                                                                    <button
                                                                        type="button"
                                                                        className="table-action"
                                                                        onClick={() => startPickupPointEdit(point)}
                                                                    >
                                                                        Edit
                                                                    </button>
                                                                </td>
                                                            </tr>
                                                        ))}
                                                    </tbody>
                                                </table>
                                            </div>
                                        )}

                                        <h3 className="student-subheading">
                                            {editingPickupPoint ? "Update pickup point" : "Add pickup point"}
                                        </h3>
                                        <form className="admin-settings-form" onSubmit={handlePickupPointSubmit}>
                                            <div className="settings-grid">
                                                <label className="settings-field">
                                                    <span>Pickup-point label</span>
                                                    <input
                                                        value={pickupPointForm.label}
                                                        onChange={(event) => setPickupPointForm((current) => ({ ...current, label: event.target.value }))}
                                                        placeholder="Enter a recognisable location"
                                                        required
                                                    />
                                                </label>
                                                <label className="settings-field">
                                                    <span>Latitude</span>
                                                    <input
                                                        type="number"
                                                        step="any"
                                                        min="-90"
                                                        max="90"
                                                        value={pickupPointForm.latitude}
                                                        onChange={(event) => setPickupPointForm((current) => ({ ...current, latitude: event.target.value }))}
                                                        required
                                                    />
                                                </label>
                                                <label className="settings-field">
                                                    <span>Longitude</span>
                                                    <input
                                                        type="number"
                                                        step="any"
                                                        min="-180"
                                                        max="180"
                                                        value={pickupPointForm.longitude}
                                                        onChange={(event) => setPickupPointForm((current) => ({ ...current, longitude: event.target.value }))}
                                                        required
                                                    />
                                                </label>
                                                <label className="settings-field student-checkbox">
                                                    <span>Active pickup point</span>
                                                    <input
                                                        type="checkbox"
                                                        checked={pickupPointForm.is_active}
                                                        onChange={(event) => setPickupPointForm((current) => ({ ...current, is_active: event.target.checked }))}
                                                    />
                                                </label>
                                            </div>
                                            <div className="settings-actions student-location-actions">
                                                <button
                                                    type="button"
                                                    className="secondary-button"
                                                    onClick={captureCurrentLocation}
                                                    disabled={locationLoading}
                                                >
                                                    {locationLoading ? "Getting location..." : "Use my current location"}
                                                </button>
                                                {editingPickupPoint && (
                                                    <button
                                                        type="button"
                                                        className="secondary-button"
                                                        onClick={() => {
                                                            setEditingPickupPoint(null);
                                                            setPickupPointForm(emptyPickupPoint());
                                                        }}
                                                    >
                                                        Cancel edit
                                                    </button>
                                                )}
                                                <button className="primary-button" type="submit" disabled={pickupPointSaving}>
                                                    {pickupPointSaving ? "Saving..." : editingPickupPoint ? "Update pickup point" : "Save pickup point"}
                                                </button>
                                            </div>
                                            <p className="muted">
                                                Current location requires browser permission and a secure connection (HTTPS or localhost). Check the displayed coordinates before saving.
                                            </p>
                                        </form>
                                    </section>
                                </div>
                            </div>
                        )}
                    </section>
                )}

                {activePage === "planning" && (
                    <section className="admin-panel">
                        <div className="section-heading">
                            <div>
                                <h2>Generate and review transport plans</h2>
                                <p className="muted">
                                    Generate pickup routes from active students, pickup points and available vehicle capacity.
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
                                        <option value="PM">Afternoon drop-off (PM)</option>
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
                                                                            <em className="planning-ride-warning">Exceeds student ride limit</em>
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
                )}
                {activePage === "tracking" && (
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
                )}

                {activePage === "access" && isSystemAdmin && (
                    <section className="admin-panel">
                        <div className="section-heading">
                            <div>
                                <h2>Review new stakeholder registrations</h2>
                                <p className="muted">Approve accounts only after confirming the person's role and relationship with this school.</p>
                            </div>
                            <button type="button" className="secondary-button" onClick={loadPendingAccounts} disabled={pendingAccountsLoading}>Refresh</button>
                        </div>
                        {pendingAccountsLoading ? (
                            <p className="empty-state">Loading access requests...</p>
                        ) : pendingAccounts.length === 0 ? (
                            <p className="empty-state">There are no pending account registrations for this school.</p>
                        ) : (
                            <div className="admin-table-wrap">
                                <table className="admin-table">
                                    <thead><tr><th>Name</th><th>Email</th><th>Requested role</th><th>Submitted</th><th>Action</th></tr></thead>
                                    <tbody>
                                        {pendingAccounts.map(account => (
                                            <tr key={account.id}>
                                                <td>{account.full_name}</td>
                                                <td>{account.email}</td>
                                                <td>{account.role}</td>
                                                <td>{account.created_at ? new Date(account.created_at).toLocaleDateString() : "—"}</td>
                                                <td><button type="button" className="primary-button" onClick={() => approveAccount(account.id)} disabled={approvingAccountId !== null}>{approvingAccountId === account.id ? "Approving..." : "Approve"}</button></td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                        <p className="muted small-text">Approval activates the account. Drivers must still have their licence and safety requirements checked before being assigned or starting trips.</p>
                    </section>
                )}

                {activePage === "staff" && isSystemAdmin && (
                    <section className="admin-panel">
                        <div className="section-heading">
                            <div>
                                <h2>Create a staff or guardian account</h2>
                                <p className="muted">
                                    This creates a user account. Driver profiles are created automatically with Driver accounts.
                                </p>
                            </div>
                        </div>

                        <form className="admin-settings-form" onSubmit={handleStaffSubmit}>
                            <div className="settings-grid">
                                <label className="settings-field">
                                    <span>Full name</span>
                                    <input name="full_name" value={staffForm.full_name} onChange={handleStaffChange} required />
                                </label>
                                <label className="settings-field">
                                    <span>Email address</span>
                                    <input type="email" name="email" value={staffForm.email} onChange={handleStaffChange} required />
                                </label>
                                <label className="settings-field">
                                    <span>Temporary password (at least 10 characters)</span>
                                    <input type="password" name="password" minLength="10" value={staffForm.password} onChange={handleStaffChange} required />
                                </label>
                                <label className="settings-field">
                                    <span>Account role</span>
                                    <select name="role" value={staffForm.role} onChange={handleStaffChange}>
                                        <option value="Driver">Driver</option>
                                        <option value="Transport Administrator">Transport Administrator</option>
                                        <option value="Parent/Guardian">Parent/Guardian</option>
                                    </select>
                                </label>

                                {staffForm.role === "Driver" && driverFields.map((field) => (
                                    <Field
                                        key={field.name}
                                        field={field}
                                        value={staffForm[field.name]}
                                        onChange={handleStaffChange}
                                    />
                                ))}

                                {staffForm.role === "Parent/Guardian" && (
                                    <label className="settings-field">
                                        <span>Existing unlinked guardian record ID</span>
                                        <input
                                            type="number"
                                            min="1"
                                            name="guardian_id"
                                            value={staffForm.guardian_id}
                                            onChange={handleStaffChange}
                                            required
                                        />
                                    </label>
                                )}
                            </div>

                            <div className="settings-actions">
                                <button className="primary-button" type="submit" disabled={staffSaving}>
                                    {staffSaving ? "Creating account..." : "Create account"}
                                </button>
                            </div>
                        </form>

                        {createdAccount?.user && (
                            <div className="created-account">
                                <h3>Account created</h3>
                                <p><strong>Name:</strong> {createdAccount.user.full_name}</p>
                                <p><strong>Email:</strong> {createdAccount.user.email}</p>
                                <p><strong>Role:</strong> {createdAccount.user.role}</p>
                                <p><strong>User ID:</strong> {createdAccount.user.id}</p>
                                {createdAccount.driver_profile && (
                                    <p><strong>Driver profile ID:</strong> {createdAccount.driver_profile.id}</p>
                                )}
                                {createdAccount.guardian_id && (
                                    <p><strong>Linked guardian ID:</strong> {createdAccount.guardian_id}</p>
                                )}
                            </div>
                        )}
                    </section>
                )}
            </main>
        </div>
    );
}

