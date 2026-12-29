import "./DriverNavigation.css";

function validPoint(point) {
    return Number.isFinite(Number(point?.latitude)) &&
        Number.isFinite(Number(point?.longitude)) &&
        point?.latitude !== null && point?.longitude !== null &&
        Number(point.latitude) >= -90 && Number(point.latitude) <= 90 &&
        Number(point.longitude) >= -180 && Number(point.longitude) <= 180;
}

function distanceMetres(a, b) {
    const radians = value => value * Math.PI / 180;
    const dLat = radians(Number(b.latitude) - Number(a.latitude));
    const dLon = radians(Number(b.longitude) - Number(a.longitude));
    const lat1 = radians(Number(a.latitude));
    const lat2 = radians(Number(b.latitude));
    const h = Math.sin(dLat / 2) ** 2 +
        Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLon / 2) ** 2;
    return 6371000 * 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
}

function formatDistance(metres) {
    return metres >= 1000
        ? `${(metres / 1000).toFixed(1)} km`
        : `${Math.round(metres)} m`;
}

export default function DriverNavigation({ routeStops = [], stopEvents = [], gpsLocation, route }) {
    const completed = new Set(stopEvents
        .filter(event => ["picked_up", "dropped_off", "absent"].includes(event.status))
        .map(event => Number(event.student_id)));
    const ordered = routeStops
        .slice()
        .sort((a, b) => Number(a.sequence_number) - Number(b.sequence_number));
    const nextIndex = ordered.findIndex(stop => !completed.has(Number(stop.student_id)));
    const nextStop = nextIndex >= 0 ? ordered[nextIndex] : null;
    const followingStop = nextIndex >= 0 ? ordered[nextIndex + 1] ?? null : null;
    const canCalculate = validPoint(gpsLocation) && validPoint(nextStop);

    let remaining = null;
    let proximity = "Waiting for a genuine GPS position";
    let eta = "Unavailable";

    if (canCalculate) {
        remaining = distanceMetres(gpsLocation, nextStop);
        if (remaining <= 100) proximity = "Arrival confirmation needed";
        else if (remaining <= 250) proximity = "Near stop";
        else if (remaining <= 1000) proximity = "Approaching stop";
        else proximity = "En route to next stop";

        const routeDistance = Number(route?.distance_km) * 1000;
        const routeMinutes = Number(route?.estimated_minutes);
        if (routeDistance > 0 && routeMinutes > 0) {
            const minutes = Math.max(1, Math.ceil(routeMinutes * remaining / routeDistance));
            eta = `About ${minutes} min`;
        } else {
            eta = "Route estimate unavailable";
        }
    } else if (!nextStop) {
        proximity = "All planned stops accounted for";
        eta = "—";
    } else if (!validPoint(nextStop)) {
        proximity = "Next stop has no usable coordinates";
    }

    return (
        <section className="subsection driver-navigation" aria-live="polite">
            <div className="section-heading">
                <div>
                    <h3>Driver navigation</h3>
                    <p className="muted">Guidance is based on the latest genuine device GPS and the planned stop coordinates.</p>
                </div>
                <span className="status-pill">{proximity}</span>
            </div>
            {nextStop ? (
                <div className="driver-navigation-grid">
                    <div className="detail-item">
                        <span>Next stop</span>
                        <strong>Stop {nextStop.sequence_number} · Student #{nextStop.student_id}</strong>
                    </div>
                    <div className="detail-item">
                        <span>Distance remaining</span>
                        <strong>{canCalculate ? formatDistance(remaining) : "Waiting for GPS"}</strong>
                    </div>
                    <div className="detail-item">
                        <span>Estimated arrival</span>
                        <strong>{eta}</strong>
                    </div>
                    <div className="detail-item">
                        <span>Next stop after that</span>
                        <strong>{followingStop ? `Stop ${followingStop.sequence_number} · Student #${followingStop.student_id}` : "Final planned stop"}</strong>
                    </div>
                </div>
            ) : (
                <p className="muted">All planned stops have an outcome recorded.</p>
            )}
            <p className="muted small-text">
                Proximity only suggests that the vehicle may have arrived. The driver must verify the student is present and manually confirm pickup, drop-off or absence. ETA is a route-based estimate and does not include live traffic data.
            </p>
        </section>
    );
}
