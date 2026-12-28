import { useCallback, useEffect, useState } from "react";
import { apiRequest } from "./services/api";

const settingFields = [
    { name: "ride_limit_minutes", label: "Maximum student ride time (minutes)", type: "number" },
    { name: "planning_buffer_percent", label: "Route planning buffer (%)", type: "number" },
    { name: "dwell_seconds", label: "Stop dwell time (seconds)", type: "number" },
    { name: "earliest_pickup_time", label: "Earliest pickup time", type: "time" },
    { name: "arrival_window_start", label: "Arrival window starts", type: "time" },
    { name: "arrival_window_end", label: "Arrival window ends", type: "time" },
    { name: "dismissal_time", label: "School dismissal time", type: "time" },
    { name: "max_wait_stop_minutes", label: "Maximum waiting time at a stop (minutes)", type: "number" },
    { name: "handover_age_limit", label: "Age limit for independent handover", type: "number" },
    { name: "absence_cutoff_time", label: "Absence reporting cutoff time", type: "time" },
];

const vehicleFields = [
    { name: "plate_number", label: "Registration number", required: true },
    { name: "name", label: "Vehicle name (optional)" },
    { name: "passenger_seats", label: "Passenger seats", type: "number", required: true },
    { name: "km_per_litre", label: "Kilometres per litre", type: "number", step: "0.01", required: true },
    { name: "status", label: "Vehicle status", required: true },
];

const driverFields = [
    { name: "licence_number", label: "Driving licence number", required: true },
    { name: "licence_expiry", label: "Licence expiry date", type: "date", required: true },
    { name: "verification_status", label: "Verification status", required: true },
];

function emptySettings() {
    return Object.fromEntries(settingFields.map((field) => [field.name, ""]));
}

function emptyVehicle() {
    return Object.fromEntries(vehicleFields.map((field) => [field.name, ""]));
}

function emptyStudent() {
    return {
        full_name: "",
        class_name: "",
        age_group: "",
        ride_limit_minutes: "",
        status: "active",
    };
}

function emptyGuardian() {
    return {
        full_name: "",
        phone: "",
        relationship: "",
        is_primary: false,
    };
}

function emptyPickupPoint() {
    return {
        label: "",
        latitude: "",
        longitude: "",
        is_active: true,
    };
}

function emptyStaff() {
    return {
        full_name: "",
        email: "",
        password: "",
        role: "Driver",
        licence_number: "",
        licence_expiry: "",
        verification_status: "",
        guardian_id: "",
    };
}

function Field({ field, value, onChange }) {
    return (
        <label className="settings-field" key={field.name}>
            <span>{field.label}</span>
            <input
                type={field.type || "text"}
                name={field.name}
                value={value ?? ""}
                onChange={onChange}
                required={field.required !== false}
                min={field.type === "number" ? "0" : undefined}
                step={field.step || (field.type === "number" ? "1" : undefined)}
            />
        </label>
    );
}

function formatDate(value) {
    if (!value) return "—";
    return String(value).slice(0, 10);
}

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
