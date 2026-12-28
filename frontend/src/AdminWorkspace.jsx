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
                <DashboardPage
                    dashboardSummary={dashboardSummary}
                    dashboardLoading={dashboardLoading}
                    loadDashboard={loadDashboard}
                    isSystemAdmin={isSystemAdmin}
                />
                )}

                {activePage === "settings" && (
                <SettingsPage
                    settingsLoading={settingsLoading}
                    handleSettingsSubmit={handleSettingsSubmit}
                    settingFields={settingFields}
                    settings={settings}
                    handleSettingsChange={handleSettingsChange}
                    settingsSaving={settingsSaving}
                    settingsExist={settingsExist}
                />
                )}

                {activePage === "vehicles" && (
                <VehicleManagementPage
                    editingVehicle={editingVehicle}
                    handleVehicleSubmit={handleVehicleSubmit}
                    vehicleFields={vehicleFields}
                    vehicleForm={vehicleForm}
                    setVehicleForm={setVehicleForm}
                    cancelVehicleEdit={cancelVehicleEdit}
                    vehicleSaving={vehicleSaving}
                    vehicles={vehicles}
                    loadVehicles={loadVehicles}
                    vehiclesLoading={vehiclesLoading}
                />
                )}

                {activePage === "drivers" && (
                <DriversPage
                    drivers={drivers}
                    loadDrivers={loadDrivers}
                    editingDriver={editingDriver}
                    handleDriverSubmit={handleDriverSubmit}
                    driverFields={driverFields}
                    driverForm={driverForm}
                    setDriverForm={setDriverForm}
                    driverSaving={driverSaving}
                    driversLoading={driversLoading}
                    setEditingDriver={setEditingDriver}
                    startDriverEdit={startDriverEdit}
                />
                )}

                {activePage === "students" && (
                <StudentsPage
                    students={students}
                    editingStudent={editingStudent}
                    handleStudentSubmit={handleStudentSubmit}
                    studentForm={studentForm}
                    setStudentForm={setStudentForm}
                    cancelStudentEdit={cancelStudentEdit}
                    studentSaving={studentSaving}
                    loadStudents={loadStudents}
                    studentsLoading={studentsLoading}
                    startStudentEdit={startStudentEdit}
                    openStudentRecords={openStudentRecords}
                    studentPagination={studentPagination}
                    studentPage={studentPage}
                    setStudentPage={setStudentPage}
                    selectedStudent={selectedStudent}
                    setSelectedStudent={setSelectedStudent}
                    guardiansLoading={guardiansLoading}
                    guardians={guardians}
                    unlinkGuardian={unlinkGuardian}
                    handleGuardianSubmit={handleGuardianSubmit}
                    guardianForm={guardianForm}
                    setGuardianForm={setGuardianForm}
                    guardianSaving={guardianSaving}
                    pickupPointsLoading={pickupPointsLoading}
                    pickupPoints={pickupPoints}
                    startPickupPointEdit={startPickupPointEdit}
                    editingPickupPoint={editingPickupPoint}
                    handlePickupPointSubmit={handlePickupPointSubmit}
                    pickupPointForm={pickupPointForm}
                    setPickupPointForm={setPickupPointForm}
                    captureCurrentLocation={captureCurrentLocation}
                    locationLoading={locationLoading}
                    setEditingPickupPoint={setEditingPickupPoint}
                    emptyPickupPoint={emptyPickupPoint}
                    pickupPointSaving={pickupPointSaving}
                />
                )}

                {activePage === "planning" && (
                <PlanningPage
                    plans={plans}
                    handleGeneratePlan={handleGeneratePlan}
                    isSystemAdmin={isSystemAdmin}
                    planningSchoolId={planningSchoolId}
                    setPlanningSchoolId={setPlanningSchoolId}
                    planningDirection={planningDirection}
                    setPlanningDirection={setPlanningDirection}
                    planningDate={planningDate}
                    setPlanningDate={setPlanningDate}
                    planSaving={planSaving}
                    loadPlans={loadPlans}
                    plansLoading={plansLoading}
                    selectedPlan={selectedPlan}
                    loadPlanDetails={loadPlanDetails}
                    formatDate={formatDate}
                    handlePlanDecision={handlePlanDecision}
                    planningWarning={planningWarning}
                    selectedRoutes={selectedRoutes}
                    selectedDriverId={selectedDriverId}
                    setSelectedDriverId={setSelectedDriverId}
                    drivers={drivers}
                    tripDate={tripDate}
                    setTripDate={setTripDate}
                    tripSavingRoute={tripSavingRoute}
                    handleCreateTrip={handleCreateTrip}
                />
                )}

                {activePage === "tracking" && (
                <TrackingPage
                    loadTrackingTrips={loadTrackingTrips}
                    trackingLoading={trackingLoading}
                    trackingTrips={trackingTrips}
                    selectedTrackingTripId={selectedTrackingTripId}
                    setSelectedTrackingTripId={setSelectedTrackingTripId}
                    setSelectedTripDetails={setSelectedTripDetails}
                    setSafetyConfirmationFeedback={setSafetyConfirmationFeedback}
                    setTrackingLocation={setTrackingLocation}
                    setTrackingLocationError={setTrackingLocationError}
                    setTrackingLocationLoading={setTrackingLocationLoading}
                    formatDate={formatDate}
                    selectedTripDetails={selectedTripDetails}
                    confirmSelectedTripSafety={confirmSelectedTripSafety}
                    safetyConfirmationBusy={safetyConfirmationBusy}
                    safetyConfirmationFeedback={safetyConfirmationFeedback}
                    trackingLocationError={trackingLocationError}
                    trackingLocationLoading={trackingLocationLoading}
                    trackingLocation={trackingLocation}
                />
                )}

                {activePage === "access" && isSystemAdmin && (
                <AccessRequestsPage
                    loadPendingAccounts={loadPendingAccounts}
                    pendingAccountsLoading={pendingAccountsLoading}
                    pendingAccounts={pendingAccounts}
                    approveAccount={approveAccount}
                    approvingAccountId={approvingAccountId}
                />
                )}

                {activePage === "staff" && isSystemAdmin && (
                <StaffAccountPage
                    handleStaffSubmit={handleStaffSubmit}
                    staffForm={staffForm}
                    handleStaffChange={handleStaffChange}
                    driverFields={driverFields}
                    staffSaving={staffSaving}
                    createdAccount={createdAccount}
                />
                )}


            </main>
        </div>
    );
}

