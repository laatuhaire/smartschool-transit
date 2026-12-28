import { useCallback, useEffect, useState } from "react";
import { apiRequest } from "./services/api";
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

    const loadSettings = useCallback(async () => {
        if (!schoolId) {
            setError("Your account is not linked to a school.");
            return;
        }

        setSettingsLoading(true);
        clearFeedback();

        try {
            const result = await apiRequest(
                `/schools/${schoolId}/settings`,
                session.token
            );

            const saved = result.data || {};
            setSettings(Object.fromEntries(
                settingFields.map((field) => [
                    field.name,
                    field.type === "time"
                        ? String(saved[field.name] ?? "").slice(0, 5)
                        : saved[field.name] ?? "",
                ])
            ));
            setSettingsExist(true);
        } catch (requestError) {
            if (requestError.message.includes("School settings not found")) {
                setSettingsExist(false);
                setSettings(emptySettings());
            } else {
                setError(requestError.message);
            }
        } finally {
            setSettingsLoading(false);
        }
    }, [schoolId, session.token, clearFeedback]);

    const loadVehicles = useCallback(async () => {
        setVehiclesLoading(true);
        clearFeedback();

        try {
            const result = await apiRequest("/vehicles", session.token);
            setVehicles(result.data || []);
        } catch (requestError) {
            setError(requestError.message);
        } finally {
            setVehiclesLoading(false);
        }
    }, [session.token, clearFeedback]);

    const loadPendingAccounts = useCallback(async () => {
        setPendingAccountsLoading(true);
        clearFeedback();
        try {
            const result = await apiRequest("/setup/pending-users", session.token);
            setPendingAccounts(Array.isArray(result.users) ? result.users : []);
        } catch (requestError) {
            setError(requestError.message);
        } finally {
            setPendingAccountsLoading(false);
        }
    }, [session.token, clearFeedback]);

    async function approveAccount(userId) {
        setApprovingAccountId(userId);
        clearFeedback();
        try {
            const result = await apiRequest(`/setup/users/${userId}/approve`, session.token, { method: "PATCH" });
            setMessage(result.message || "Account approved.");
            setPendingAccounts(current => current.filter(user => user.id !== userId));
        } catch (requestError) {
            setError(requestError.message);
        } finally {
            setApprovingAccountId(null);
        }
    }

    const loadDrivers = useCallback(async () => {
        setDriversLoading(true);
        clearFeedback();

        try {
            const result = await apiRequest("/drivers", session.token);
            setDrivers(result.data || []);
        } catch (requestError) {
            setError(requestError.message);
        } finally {
            setDriversLoading(false);
        }
    }, [session.token, clearFeedback]);

    const loadDashboard = useCallback(async () => {
        setDashboardLoading(true);
        clearFeedback();

        try {
            const [vehicleResult, driverResult, studentResult, tripResult] =
                await Promise.all([
                    apiRequest("/vehicles", session.token),
                    apiRequest("/drivers", session.token),
                    apiRequest("/students?page=1&limit=1", session.token),
                    apiRequest("/trips", session.token)
                ]);

            const tripsForAccessScope = Array.isArray(tripResult.trips)
                ? tripResult.trips
                : [];

            setDashboardSummary({
                vehicles: Array.isArray(vehicleResult.data) ? vehicleResult.data.length : 0,
                drivers: Array.isArray(driverResult.data) ? driverResult.data.length : 0,
                students: Number(studentResult.pagination?.total ?? studentResult.data?.length ?? 0),
                trips: tripsForAccessScope.length,
                activeTrips: tripsForAccessScope.filter(trip => trip.state === "in_progress").length
            });
        } catch (requestError) {
            setDashboardSummary(null);
            setError(requestError.message);
        } finally {
            setDashboardLoading(false);
        }
    }, [session.token, clearFeedback]);

    const loadStudents = useCallback(async (page = studentPage) => {
        setStudentsLoading(true);
        clearFeedback();

        try {
            const result = await apiRequest(
                `/students?page=${page}&limit=20`,
                session.token
            );
            setStudents(result.data || []);
            setStudentPagination(result.pagination || null);
        } catch (requestError) {
            setError(requestError.message);
        } finally {
            setStudentsLoading(false);
        }
    }, [session.token, studentPage, clearFeedback]);

    const loadPlans = useCallback(async () => {
        if (isSystemAdmin && !planningSchoolId.trim()) {
            setPlans([]);
            setError("Enter the school ID to load its transport plans.");
            return;
        }

        setPlansLoading(true);
        clearFeedback();

        try {
            const query = isSystemAdmin
                ? `?school_id=${encodeURIComponent(planningSchoolId.trim())}`
                : "";
            const result = await apiRequest(`/plans${query}`, session.token);
            setPlans(result.plans || []);
        } catch (requestError) {
            setError(requestError.message);
        } finally {
            setPlansLoading(false);
        }
    }, [isSystemAdmin, planningSchoolId, session.token, clearFeedback]);

    async function loadPlanDetails(planId) {
        clearFeedback();

        try {
            const result = await apiRequest(`/plans/${planId}`, session.token);
            setSelectedPlan(result.plan || null);
            setSelectedRoutes(result.routes || []);
            setPlanningWarning("");
        } catch (requestError) {
            setError(requestError.message);
        }
    }

    async function handleGeneratePlan(event) {
        event.preventDefault();
        clearFeedback();

        if (!planningDate) {
            setError("Choose the date this transport plan should take effect.");
            return;
        }

        if (isSystemAdmin &&
            (!planningSchoolId.trim() ||
             !Number.isInteger(Number(planningSchoolId)) ||
             Number(planningSchoolId) < 1)) {
            setError("Enter a valid school ID before generating a plan.");
            return;
        }

        const payload = {
            direction: planningDirection,
            effective_from: planningDate,
        };

        if (isSystemAdmin) {
            payload.school_id = Number(planningSchoolId);
        }

        setPlanSaving(true);

        try {
            const result = await apiRequest("/plans/generate", session.token, {
                method: "POST",
                body: JSON.stringify(payload),
            });

            setSelectedPlan(result.plan || null);
            setSelectedRoutes(result.routes || []);
            setPlanningWarning(
                result.estimates?.road_distance_warning ||
                "Route distances and travel times are estimates, not live road-navigation measurements."
            );

            const query = isSystemAdmin
                ? `?school_id=${encodeURIComponent(planningSchoolId.trim())}`
                : "";
            const refreshed = await apiRequest(`/plans${query}`, session.token);
            setPlans(refreshed.plans || []);

            setMessage(result.message || "Transport plan generated as a draft.");
        } catch (requestError) {
            setError(requestError.message);
        } finally {
            setPlanSaving(false);
        }
    }

    async function handlePlanDecision(decision) {
        if (!selectedPlan?.id) return;

        clearFeedback();
        setPlanSaving(true);

        try {
            const result = await apiRequest(
                `/plans/${selectedPlan.id}/${decision}`,
                session.token,
                { method: "PATCH" }
            );

            const detail = await apiRequest(
                `/plans/${selectedPlan.id}`,
                session.token
            );
            setSelectedPlan(detail.plan || null);
            setSelectedRoutes(detail.routes || []);

            const query = isSystemAdmin
                ? `?school_id=${encodeURIComponent(planningSchoolId.trim())}`
                : "";
            const refreshed = await apiRequest(`/plans${query}`, session.token);
            setPlans(refreshed.plans || []);

            setMessage(result.message ||
                (decision === "approve" ? "Plan approved." : "Plan rejected."));
        } catch (requestError) {
            setError(requestError.message);
        } finally {
            setPlanSaving(false);
        }
    }

    async function handleCreateTrip(route) {
        clearFeedback();

        if (isSystemAdmin) {
            setError("Trip assignment is available to the Transport Administrator for their own school.");
            return;
        }

        if (!route.vehicle_id || !selectedDriverId || !tripDate) {
            setError("Choose a driver and trip date. The route must already have an assigned vehicle.");
            return;
        }

        setTripSavingRoute(route.id);

        try {
            const result = await apiRequest("/trips", session.token, {
                method: "POST",
                body: JSON.stringify({
                    route_id: route.id,
                    driver_id: Number(selectedDriverId),
                    vehicle_id: route.vehicle_id,
                    trip_date: tripDate,
                }),
            });

            setMessage(result.message || "Trip created successfully.");
        } catch (requestError) {
            setError(requestError.message);
        } finally {
            setTripSavingRoute(null);
        }
    }
    const loadTrackingTrips = useCallback(async () => {
        setTrackingLoading(true);
        setTrackingLocationError("");

        try {
            const result = await apiRequest("/trips", session.token);
            const availableTrips = result.trips || [];

            setTrackingTrips(availableTrips);
            setSelectedTrackingTripId((current) => {
                if (current && availableTrips.some(
                    (trip) => String(trip.id) === String(current)
                )) {
                    return String(current);
                }

                const activeTrip = availableTrips.find(
                    (trip) => trip.state === "in_progress"
                );

                return String(activeTrip?.id ?? availableTrips[0]?.id ?? "");
            });
        } catch (requestError) {
            setTrackingLocationError(requestError.message);
            setTrackingTrips([]);
        } finally {
            setTrackingLoading(false);
        }
    }, [session.token]);

    useEffect(() => {
        let cancelled = false;

        queueMicrotask(() => {
            if (cancelled) return;
            if (activePage === "dashboard") loadDashboard();
            if (activePage === "settings") loadSettings();
            if (activePage === "vehicles") loadVehicles();
            if (activePage === "drivers") loadDrivers();
            if (activePage === "students") loadStudents();
            if (activePage === "planning") {
                loadPlans();
                if (!isSystemAdmin) {
                    loadVehicles();
                    loadDrivers();
                }
            }
            if (activePage === "tracking") loadTrackingTrips();
            if (activePage === "access" && isSystemAdmin) loadPendingAccounts();
        });

        return () => {
            cancelled = true;
        };
    }, [
        activePage,
        loadDashboard,
        loadSettings,
        loadVehicles,
        loadDrivers,
        loadStudents,
        loadPlans,
        loadTrackingTrips,
        loadPendingAccounts,
        isSystemAdmin,
    ]);

    useEffect(() => {
        let cancelled = false;

        if (activePage !== "tracking" || !selectedTrackingTripId) {
            return undefined;
        }

        apiRequest(`/trips/${selectedTrackingTripId}`, session.token)
            .then((result) => {
                if (!cancelled) setSelectedTripDetails(result);
            })
            .catch((requestError) => {
                if (!cancelled) {
                    setSelectedTripDetails(null);
                    setSafetyConfirmationFeedback(requestError.message);
                }
            });

        return () => {
            cancelled = true;
        };
    }, [activePage, selectedTrackingTripId, session.token]);

    async function confirmSelectedTripSafety() {
        if (!selectedTrackingTripId) return;

        setSafetyConfirmationBusy(true);
        setSafetyConfirmationFeedback("");

        try {
            const result = await apiRequest(
                `/trips/${selectedTrackingTripId}/safety-check/confirm`,
                session.token,
                { method: "PATCH" }
            );

            const details = await apiRequest(
                `/trips/${selectedTrackingTripId}`,
                session.token
            );

            setSelectedTripDetails(details);
            setSafetyConfirmationFeedback(
                result.message || "Safety declaration confirmed."
            );
            await loadTrackingTrips();
        } catch (requestError) {
            setSafetyConfirmationFeedback(requestError.message);
        } finally {
            setSafetyConfirmationBusy(false);
        }
    }

    // Refresh the selected trip's latest GPS position every 10 seconds.
    useEffect(() => {
        if (activePage !== "tracking" || !selectedTrackingTripId) {
            return undefined;
        }

        let cancelled = false;

        const refreshLocation = async () => {
            try {
                const result = await apiRequest(
                    `/trips/${selectedTrackingTripId}/location`,
                    session.token
                );

                if (!cancelled) {
                    setTrackingLocation(result);
                    setTrackingLocationError("");
                }
            } catch (requestError) {
                if (!cancelled) {
                    setTrackingLocationError(requestError.message);
                    setTrackingLocation(null);
                }
            } finally {
                if (!cancelled) {
                    setTrackingLocationLoading(false);
                }
            }
        };

        queueMicrotask(() => {
            if (!cancelled) {
                setTrackingLocationLoading(true);
                refreshLocation();
            }
        });

        const intervalId = window.setInterval(refreshLocation, 10000);

        return () => {
            cancelled = true;
            window.clearInterval(intervalId);
        };
    }, [activePage, selectedTrackingTripId, session.token]);

    function handleSettingsChange(event) {
        const { name, value } = event.target;
        setSettings((current) => ({ ...current, [name]: value }));
    }

    async function handleSettingsSubmit(event) {
        event.preventDefault();
        clearFeedback();

        const missing = settingFields.find(
            (field) => settings[field.name] === ""
        );

        if (missing) {
            setError(`Please enter ${missing.label.toLowerCase()}.`);
            return;
        }

        const values = Object.fromEntries(
            settingFields.map((field) => [
                field.name,
                field.type === "number" ? Number(settings[field.name]) : settings[field.name],
            ])
        );

        const invalid = settingFields.find(
            (field) => field.type === "number" &&
                (!Number.isInteger(values[field.name]) || values[field.name] < 0)
        );

        if (invalid) {
            setError(`${invalid.label} must be a non-negative whole number.`);
            return;
        }

        setSettingsSaving(true);

        try {
            const result = await apiRequest(
                `/schools/${schoolId}/settings`,
                session.token,
                {
                    method: settingsExist ? "PATCH" : "PUT",
                    body: JSON.stringify(values),
                }
            );

            const saved = result.data || values;
            setSettings(Object.fromEntries(
                settingFields.map((field) => [
                    field.name,
                    field.type === "time"
                        ? String(saved[field.name] ?? values[field.name]).slice(0, 5)
                        : saved[field.name] ?? values[field.name],
                ])
            ));

            setSettingsExist(true);
            setMessage("School settings saved successfully.");
        } catch (requestError) {
            setError(requestError.message);
        } finally {
            setSettingsSaving(false);
        }
    }

    function startVehicleEdit(vehicle) {
        setEditingVehicle(vehicle.id);
        setVehicleForm({
            plate_number: vehicle.plate_number ?? "",
            name: vehicle.name ?? "",
            passenger_seats: String(vehicle.passenger_seats ?? ""),
            km_per_litre: String(vehicle.km_per_litre ?? ""),
            status: vehicle.status ?? "",
        });
        clearFeedback();
    }

    function cancelVehicleEdit() {
        setEditingVehicle(null);
        setVehicleForm(emptyVehicle());
    }

    async function handleVehicleSubmit(event) {
        event.preventDefault();
        clearFeedback();

        const payload = {
            plate_number: vehicleForm.plate_number.trim(),
            name: vehicleForm.name.trim() || null,
            passenger_seats: Number(vehicleForm.passenger_seats),
            km_per_litre: Number(vehicleForm.km_per_litre),
            status: vehicleForm.status.trim(),
        };

        if (!payload.plate_number || !payload.status ||
            !Number.isInteger(payload.passenger_seats) ||
            payload.passenger_seats < 1 ||
            !Number.isFinite(payload.km_per_litre) ||
            payload.km_per_litre <= 0) {
            setError("Enter a registration number, valid seat count, fuel efficiency and status.");
            return;
        }

        if (!editingVehicle && !schoolId) {
            setError("Your account must be linked to a school before registering a vehicle.");
            return;
        }

        if (!editingVehicle && isSystemAdmin) {
            payload.school_id = Number(schoolId);
        }

        setVehicleSaving(true);

        try {
            const result = await apiRequest(
                editingVehicle ? `/vehicles/${editingVehicle}` : "/vehicles",
                session.token,
                {
                    method: editingVehicle ? "PATCH" : "POST",
                    body: JSON.stringify(payload),
                }
            );

            setMessage(result.message || "Vehicle saved successfully.");
            cancelVehicleEdit();
            await loadVehicles();
        } catch (requestError) {
            setError(requestError.message);
        } finally {
            setVehicleSaving(false);
        }
    }

    function startDriverEdit(driver) {
        setEditingDriver(driver.id);
        setDriverForm({
            licence_number: driver.licence_number ?? "",
            licence_expiry: formatDate(driver.licence_expiry) === "—"
                ? ""
                : formatDate(driver.licence_expiry),
            verification_status: driver.verification_status ?? "",
        });
        clearFeedback();
    }

    async function handleDriverSubmit(event) {
        event.preventDefault();
        clearFeedback();

        if (!driverForm.licence_number.trim() ||
            !driverForm.licence_expiry ||
            !driverForm.verification_status.trim()) {
            setError("Complete all driver profile fields.");
            return;
        }

        setDriverSaving(true);

        try {
            const result = await apiRequest(
                `/drivers/${editingDriver}`,
                session.token,
                {
                    method: "PATCH",
                    body: JSON.stringify({
                        licence_number: driverForm.licence_number.trim(),
                        licence_expiry: driverForm.licence_expiry,
                        verification_status: driverForm.verification_status.trim(),
                    }),
                }
            );

            setMessage(result.message || "Driver profile updated.");
            setEditingDriver(null);
            await loadDrivers();
        } catch (requestError) {
            setError(requestError.message);
        } finally {
            setDriverSaving(false);
        }
    }

    function handleStaffChange(event) {
        const { name, value } = event.target;
        setStaffForm((current) => ({ ...current, [name]: value }));
    }

    async function handleStaffSubmit(event) {
        event.preventDefault();
        clearFeedback();
        setCreatedAccount(null);

        const payload = {
            full_name: staffForm.full_name.trim(),
            email: staffForm.email.trim(),
            password: staffForm.password,
            role: staffForm.role,
        };

        if (!payload.full_name || !payload.email || payload.password.length < 10) {
            setError("Enter the staff member's name, valid email and a password of at least 10 characters.");
            return;
        }

        if (payload.role === "Driver") {
            if (!staffForm.licence_number.trim() ||
                !staffForm.licence_expiry ||
                !staffForm.verification_status.trim()) {
                setError("Driver accounts require licence number, expiry date and verification status.");
                return;
            }

            payload.licence_number = staffForm.licence_number.trim();
            payload.licence_expiry = staffForm.licence_expiry;
            payload.verification_status = staffForm.verification_status.trim();
        }

        if (payload.role === "Parent/Guardian") {
            if (!Number.isInteger(Number(staffForm.guardian_id)) ||
                Number(staffForm.guardian_id) <= 0) {
                setError("Enter the ID of an existing unlinked guardian record.");
                return;
            }
            payload.guardian_id = Number(staffForm.guardian_id);
        }

        setStaffSaving(true);

        try {
            const result = await apiRequest("/setup/users", session.token, {
                method: "POST",
                body: JSON.stringify(payload),
            });

            setCreatedAccount(result);
            setMessage(result.message || "User account created successfully.");
            setStaffForm(emptyStaff());
        } catch (requestError) {
            setError(requestError.message);
        } finally {
            setStaffSaving(false);
        }
    }

    function startStudentEdit(student) {
        setEditingStudent(student.id);
        setStudentForm({
            full_name: student.full_name ?? "",
            class_name: student.class_name ?? "",
            age_group: student.age_group ?? "",
            ride_limit_minutes: String(student.ride_limit_minutes ?? ""),
            status: student.status ?? "active",
        });
        setSelectedStudent(null);
        clearFeedback();
    }

    function cancelStudentEdit() {
        setEditingStudent(null);
        setStudentForm(emptyStudent());
    }

    async function handleStudentSubmit(event) {
        event.preventDefault();
        clearFeedback();

        const payload = {
            full_name: studentForm.full_name.trim(),
            class_name: studentForm.class_name.trim(),
            age_group: studentForm.age_group.trim(),
            ride_limit_minutes: Number(studentForm.ride_limit_minutes),
            status: studentForm.status,
        };

        if (
            !payload.full_name ||
            !payload.class_name ||
            !payload.age_group ||
            !Number.isInteger(payload.ride_limit_minutes) ||
            payload.ride_limit_minutes <= 0 ||
            !["active", "inactive"].includes(payload.status)
        ) {
            setError("Enter the student's name, class, age group, a positive whole-number ride limit and status.");
            return;
        }

        if (!editingStudent && !schoolId) {
            setError("Your account must be linked to a school before registering a student.");
            return;
        }

        if (!editingStudent && isSystemAdmin) {
            payload.school_id = Number(schoolId);
        }

        setStudentSaving(true);

        try {
            const result = await apiRequest(
                editingStudent ? `/students/${editingStudent}` : "/students",
                session.token,
                {
                    method: editingStudent ? "PATCH" : "POST",
                    body: JSON.stringify(payload),
                }
            );

            setMessage(result.message || "Student saved successfully.");
            cancelStudentEdit();
            await loadStudents();
        } catch (requestError) {
            setError(requestError.message);
        } finally {
            setStudentSaving(false);
        }
    }

    async function openStudentRecords(student) {
        setSelectedStudent(student);
        setGuardians([]);
        setPickupPoints([]);
        setGuardianForm(emptyGuardian());
        setPickupPointForm(emptyPickupPoint());
        setEditingPickupPoint(null);
        clearFeedback();

        setGuardiansLoading(true);
        setPickupPointsLoading(true);

        try {
            const [guardianResult, pickupResult] = await Promise.all([
                apiRequest(`/students/${student.id}/guardians`, session.token),
                apiRequest(`/students/${student.id}/pickup-points`, session.token),
            ]);

            setGuardians(guardianResult.data || []);
            setPickupPoints(pickupResult.data || []);
        } catch (requestError) {
            setError(requestError.message);
        } finally {
            setGuardiansLoading(false);
            setPickupPointsLoading(false);
        }
    }

    async function handleGuardianSubmit(event) {
        event.preventDefault();
        clearFeedback();

        if (!selectedStudent) return;

        const payload = {
            full_name: guardianForm.full_name.trim(),
            phone: guardianForm.phone.trim(),
            relationship: guardianForm.relationship.trim(),
            is_primary: guardianForm.is_primary,
        };

        if (!payload.full_name || !payload.phone || !payload.relationship) {
            setError("Enter the guardian's name, phone number and relationship.");
            return;
        }

        setGuardianSaving(true);

        try {
            const result = await apiRequest(
                `/students/${selectedStudent.id}/guardians`,
                session.token,
                {
                    method: "POST",
                    body: JSON.stringify(payload),
                }
            );

            setMessage(result.message || "Guardian linked successfully.");
            setGuardianForm(emptyGuardian());

            const refreshed = await apiRequest(
                `/students/${selectedStudent.id}/guardians`,
                session.token
            );
            setGuardians(refreshed.data || []);
        } catch (requestError) {
            setError(requestError.message);
        } finally {
            setGuardianSaving(false);
        }
    }

    async function unlinkGuardian(guardianId) {
        if (!selectedStudent) return;
        if (!window.confirm("Unlink this guardian from the selected student?")) return;

        clearFeedback();

        try {
            const result = await apiRequest(
                `/students/${selectedStudent.id}/guardians/${guardianId}`,
                session.token,
                { method: "DELETE" }
            );

            setMessage(result.message || "Guardian unlinked.");
            const refreshed = await apiRequest(
                `/students/${selectedStudent.id}/guardians`,
                session.token
            );
            setGuardians(refreshed.data || []);
        } catch (requestError) {
            setError(requestError.message);
        }
    }

    function startPickupPointEdit(point) {
        setEditingPickupPoint(point.id);
        setPickupPointForm({
            label: point.label ?? "",
            latitude: String(point.latitude ?? ""),
            longitude: String(point.longitude ?? ""),
            is_active: point.is_active === true,
        });
        clearFeedback();
    }

    function captureCurrentLocation() {
        clearFeedback();

        if (!navigator.geolocation) {
            setError("This browser does not support location capture.");
            return;
        }

        setLocationLoading(true);

        navigator.geolocation.getCurrentPosition(
            (position) => {
                setPickupPointForm((current) => ({
                    ...current,
                    latitude: String(position.coords.latitude),
                    longitude: String(position.coords.longitude),
                }));
                setLocationLoading(false);
                setMessage("Current browser location captured. Confirm the pickup point before saving.");
            },
            (locationError) => {
                setLocationLoading(false);
                setError(
                    locationError.code === locationError.PERMISSION_DENIED
                        ? "Location permission was denied. Enter the coordinates manually or allow location access."
                        : "The browser could not obtain your current location."
                );
            },
            { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 }
        );
    }

    async function handlePickupPointSubmit(event) {
        event.preventDefault();
        clearFeedback();

        if (!selectedStudent) return;

        const latitude = Number(pickupPointForm.latitude);
        const longitude = Number(pickupPointForm.longitude);
        const payload = {
            label: pickupPointForm.label.trim(),
            latitude,
            longitude,
            is_active: pickupPointForm.is_active,
        };

        if (
            !payload.label ||
            pickupPointForm.latitude === "" ||
            pickupPointForm.longitude === "" ||
            !Number.isFinite(latitude) ||
            latitude < -90 ||
            latitude > 90 ||
            !Number.isFinite(longitude) ||
            longitude < -180 ||
            longitude > 180
        ) {
            setError("Enter a pickup-point label and valid latitude and longitude.");
            return;
        }

        setPickupPointSaving(true);

        try {
            const result = await apiRequest(
                editingPickupPoint
                    ? `/students/${selectedStudent.id}/pickup-points/${editingPickupPoint}`
                    : `/students/${selectedStudent.id}/pickup-points`,
                session.token,
                {
                    method: editingPickupPoint ? "PATCH" : "POST",
                    body: JSON.stringify(payload),
                }
            );

            setMessage(result.message || "Pickup point saved successfully.");
            setEditingPickupPoint(null);
            setPickupPointForm(emptyPickupPoint());

            const refreshed = await apiRequest(
                `/students/${selectedStudent.id}/pickup-points`,
                session.token
            );
            setPickupPoints(refreshed.data || []);
        } catch (requestError) {
            setError(requestError.message);
        } finally {
            setPickupPointSaving(false);
        }
    }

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
    };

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
