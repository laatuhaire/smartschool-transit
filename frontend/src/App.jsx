import { useCallback, useEffect, useState } from "react";
import { apiRequest } from "./services/api";
import AdminWorkspace from "./AdminWorkspace";
import ParentWorkspace from "./ParentWorkspace";
import PublicSite from "./PublicSite";
import DriverWorkspace from "./features/driver/DriverWorkspace";

function readSavedSession() {
    try {
        const saved = sessionStorage.getItem("sst_session");
        if (!saved) return null;

        const session = JSON.parse(saved);
        const tokenPayload = session.token?.split(".")[1];
        const base64Payload = tokenPayload
            ? tokenPayload.replace(/-/g, "+").replace(/_/g, "/")
            : "";
        const paddedPayload = base64Payload
            ? base64Payload.padEnd(Math.ceil(base64Payload.length / 4) * 4, "=")
            : "";
        const tokenExpiry = paddedPayload
            ? JSON.parse(atob(paddedPayload)).exp * 1000
            : null;
        const expiresAt = session.expiresAt || tokenExpiry;

        if (!expiresAt || expiresAt <= Date.now()) {
            sessionStorage.removeItem("sst_session");
            return null;
        }

        return { ...session, expiresAt };
    } catch {
        sessionStorage.removeItem("sst_session");
        return null;
    }
}

export default function App() {
    const [session, setSession] = useState(readSavedSession);
    const [sessionWarning, setSessionWarning] = useState(false);

    const logout = useCallback(() => {
        sessionStorage.removeItem("sst_session");
        setSession(null);
        setSessionWarning(false);
    }, []);

    useEffect(() => {
        if (!session?.expiresAt) return undefined;

        const warningDelay = Math.max(0, session.expiresAt - Date.now() - 5 * 60 * 1000);
        const expiryDelay = Math.max(0, session.expiresAt - Date.now());
        const warningTimer = window.setTimeout(() => setSessionWarning(true), warningDelay);
        const expiryTimer = window.setTimeout(logout, expiryDelay);

        return () => {
            window.clearTimeout(warningTimer);
            window.clearTimeout(expiryTimer);
        };
    }, [session?.expiresAt, logout]);

    async function login(email, password) {
        const data = await apiRequest("/auth/login", null, {
            method: "POST",
            body: JSON.stringify({ email, password }),
        });

        const newSession = {
            token: data.token,
            user: data.user,
            expiresAt: Date.now() + 60 * 60 * 1000,
        };

        sessionStorage.setItem("sst_session", JSON.stringify(newSession));
        setSession(newSession);
        setSessionWarning(false);
    }

    async function registerAccount(payload) {
        return apiRequest("/auth/register", null, {
            method: "POST",
            body: JSON.stringify(payload),
        });
    }

    async function registerSchool(payload) {
        return apiRequest("/auth/register-school", null, {
            method: "POST",
            body: JSON.stringify(payload),
        });
    }

    if (!session) {
        return <PublicSite onLogin={login} onRegister={registerAccount} onRegisterSchool={registerSchool} />;
    }

    const role = session.user?.role;

    if (role === "System Administrator" || role === "Transport Administrator") {
        return <AdminWorkspace session={session} onLogout={logout} sessionWarning={sessionWarning} />;
    }

    if (role === "Parent/Guardian") {
        return <ParentWorkspace session={session} onLogout={logout} sessionWarning={sessionWarning} />;
    }

    if (role === "Driver") {
        return <DriverWorkspace session={session} onLogout={logout} sessionWarning={sessionWarning} />;
    }

    return (
        <div className="login-page">
            <div className="login-panel">
                <h1>Workspace not available yet</h1>
                <p className="muted">
                    Your account is signed in, but its workspace has not been
                    implemented in this frontend milestone.
                </p>
                <button className="primary-button" onClick={logout}>Sign out</button>
            </div>
        </div>
    );
}
