import { useCallback, useEffect } from "react";
import { apiRequest } from "../../services/api";
import { emptySettings, settingFields } from "./adminConfig";

export default function useAdminData({ session, schoolId, isSystemAdmin, state, clearFeedback }) {
    const {
        activePage,
        setDashboardSummary,
        setDashboardLoading,
        setSettings,
        setSettingsLoading,
        setSettingsExist,
        setVehicles,
        setVehiclesLoading,
        setDrivers,
        setDriversLoading,
        setPendingAccounts,
        setPendingAccountsLoading,
        setApprovingAccountId,
        setStudents,
        setStudentsLoading,
        studentPage,
        setStudentPagination,
        planningSchoolId,
        planningDirection,
        planningDate,
        setPlans,
        setPlansLoading,
        setPlanSaving,
        selectedPlan,
        setSelectedPlan,
        setSelectedRoutes,
        setPlanningWarning,
        selectedDriverId,
        tripDate,
        setTripSavingRoute,
        setTrackingTrips,
        setTrackingLoading,
        setSchoolLocation,
        selectedTrackingTripId,
        setSelectedTrackingTripId,
        setTrackingLocation,
        setTrackingLocationLoading,
        setTrackingLocationError,
        setSelectedTripDetails,
        setSafetyConfirmationBusy,
        setSafetyConfirmationFeedback,
        setError,
        setMessage,
    } = state;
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
    const loadSchoolLocation = useCallback(async () => {
        if (!schoolId) {
            setSchoolLocation(null);
            return;
        }

        try {
            const result = await apiRequest(`/schools/${schoolId}`, session.token);
            setSchoolLocation(result.data || null);
        } catch {
            setSchoolLocation(null);
        }
    }, [schoolId, session.token, setSchoolLocation]);

    const loadTrackingTrips = useCallback(async (quiet = false) => {
        if (!quiet) setTrackingLoading(true);
        setTrackingLocationError("");

        try {
            const result = await apiRequest("/trips", session.token);
            const availableTrips = Array.isArray(result.trips) ? result.trips : [];

            setTrackingTrips(availableTrips);
            setSelectedTrackingTripId((current) => {
                // Always follow a currently running journey rather than keeping
                // the previously selected completed trip on the map.
                const activeTrips = availableTrips
                    .filter(trip => trip.state === "in_progress")
                    .sort((a, b) =>
                        Number(b.id) - Number(a.id)
                    );
                if (activeTrips.length) return String(activeTrips[0].id);

                if (current && availableTrips.some(
                    trip => String(trip.id) === String(current)
                )) return String(current);

                const latestTrip = availableTrips
                    .slice()
                    .sort((a, b) => Number(b.id) - Number(a.id))[0];
                return String(latestTrip?.id ?? "");
            });
        } catch (requestError) {
            setTrackingLocationError(requestError.message);
            setTrackingTrips([]);
        } finally {
            if (!quiet) setTrackingLoading(false);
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
            if (activePage === "tracking") {
                loadSchoolLocation();
                loadTrackingTrips();
                loadVehicles();
                loadDrivers();
            }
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
        loadSchoolLocation,
        loadPendingAccounts,
        isSystemAdmin,
    ]);

    useEffect(() => {
        let cancelled = false;

        if (activePage !== "tracking" || !selectedTrackingTripId) {
            setTrackingLocation(null);
            setSelectedTripDetails(null);
            return undefined;
        }

        // Clear the previous journey's GPS immediately so it cannot remain
        // visible while the newly selected journey is being loaded.
        setTrackingLocation(null);
        setTrackingLocationLoading(true);
        setSelectedTripDetails(null);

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

    useEffect(() => {
        if (activePage !== "tracking") return undefined;
        const intervalId = window.setInterval(() => {
            loadTrackingTrips(true);
        }, 10000);
        return () => window.clearInterval(intervalId);
    }, [activePage, loadTrackingTrips]);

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

    async function recordTripStopEvent(studentId, status, reason = "") {
        if (!selectedTrackingTripId) return;
        setSafetyConfirmationFeedback("");
        setSafetyConfirmationBusy(true);
        try {
            const result = await apiRequest(
                `/trips/${selectedTrackingTripId}/stops`,
                session.token,
                {
                    method: "POST",
                    body: JSON.stringify({
                        student_id: Number(studentId),
                        status,
                        ...(reason.trim() ? { reason: reason.trim() } : {}),
                        device_time: new Date().toISOString()
                    })
                }
            );
            const details = await apiRequest(`/trips/${selectedTrackingTripId}`, session.token);
            setSelectedTripDetails(details);
            setSafetyConfirmationFeedback(result.message || "Student outcome recorded.");
            await loadTrackingTrips();
        } catch (requestError) {
            setSafetyConfirmationFeedback(requestError.message);
        } finally {
            setSafetyConfirmationBusy(false);
        }
    }

    async function resolveTripIncident(incidentId, payload) {
        if (!selectedTrackingTripId) return;
        setSafetyConfirmationFeedback("");
        setSafetyConfirmationBusy(true);
        try {
            const result = await apiRequest(
                `/trips/${selectedTrackingTripId}/incidents/${incidentId}`,
                session.token,
                { method: "PATCH", body: JSON.stringify(payload) }
            );
            const details = await apiRequest(`/trips/${selectedTrackingTripId}`, session.token);
            setSelectedTripDetails(details);
            await loadTrackingTrips();
            setSafetyConfirmationFeedback(result.message || "Disruption updated.");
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
                    // Keep the last genuine reading visible, but never present it as live.
                    setTrackingLocation(current => current?.location
                        ? { ...current, is_stale: true }
                        : current);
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

    return {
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
        loadSchoolLocation,
        confirmSelectedTripSafety,
        resolveTripIncident,
        recordTripStopEvent,
    };
}
