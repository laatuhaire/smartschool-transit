import { apiRequest } from "../../services/api";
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
} from "./adminConfig";

export default function useAdminForms({ session, schoolId, isSystemAdmin, state, data, clearFeedback }) {
    const {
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
    } = state;

    const {
        loadSettings,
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

    return {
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
    };
}
