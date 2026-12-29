import "./DriverRouteMap.css";

function isCoordinate(value, minimum, maximum) {
    const number = Number(value);
    return value !== null && value !== undefined && Number.isFinite(number) &&
        number >= minimum && number <= maximum;
}

function validPoint(point) {
    return isCoordinate(point?.latitude, -90, 90) &&
        isCoordinate(point?.longitude, -180, 180);
}

export default function DriverRouteMap({ routeStops = [], gpsLocation, tripState }) {
    const stops = routeStops
        .filter(validPoint)
        .slice()
        .sort((a, b) => Number(a.sequence_number) - Number(b.sequence_number));

    const hasLivePosition = validPoint(gpsLocation);
    const points = [
        ...(hasLivePosition ? [gpsLocation] : []),
        ...stops
    ];

    if (!points.length) {
        return (
            <section className="subsection driver-route-map">
                <h3>Optional route map</h3>
                <p className="muted">The planned stops do not yet have usable map coordinates. Ask transport management to review the route.</p>
            </section>
        );
    }

    const latitudes = points.map(point => Number(point.latitude));
    const longitudes = points.map(point => Number(point.longitude));
    const padding = 0.008;
    const minLatitude = Math.min(...latitudes) - padding;
    const maxLatitude = Math.max(...latitudes) + padding;
    const minLongitude = Math.min(...longitudes) - padding;
    const maxLongitude = Math.max(...longitudes) + padding;
    const bounds = [minLongitude, minLatitude, maxLongitude, maxLatitude]
        .map(value => value.toFixed(6))
        .join("%2C");

    const marker = hasLivePosition
        ? `&marker=${Number(gpsLocation.latitude).toFixed(6)}%2C${Number(gpsLocation.longitude).toFixed(6)}`
        : "";
    const mapUrl = `https://www.openstreetmap.org/export/embed.html?bbox=${bounds}&layer=mapnik${marker}`;

    const directionsPoints = [
        ...(hasLivePosition ? [gpsLocation] : []),
        ...stops
    ];
    const route = directionsPoints
        .map(point => `${Number(point.latitude).toFixed(6)},${Number(point.longitude).toFixed(6)}`)
        .join(";");
    const directionsUrl = directionsPoints.length > 1
        ? `https://www.openstreetmap.org/directions?engine=fossgis_osrm_car&route=${encodeURIComponent(route)}`
        : null;

    return (
        <section className="subsection driver-route-map" aria-label="Optional route guidance map">
            <div className="driver-route-map-heading">
                <div>
                    <h3>Optional route guidance</h3>
                    <p className="muted">
                        {hasLivePosition
                            ? "The map includes your latest actual device location and the planned pickup stops."
                            : "The map shows the planned pickup stops in their approved sequence. Your live position appears after GPS is shared."}
                        {" "}Use your judgement and follow road safety rules; this map is guidance, not a compulsory road choice.
                    </p>
                </div>
                <span className="status-pill">{stops.length} planned stops</span>
            </div>
            <div className="driver-route-map-frame">
                <iframe
                    title="OpenStreetMap planned route and pickup stops"
                    src={mapUrl}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                />
            </div>
            <div className="driver-route-map-actions">
                {directionsUrl && (
                    <a href={directionsUrl} target="_blank" rel="noreferrer">
                        Open turn-by-turn route guidance
                    </a>
                )}
                <span className="muted small-text">
                    {tripState === "in_progress" && hasLivePosition
                        ? "Live marker uses the latest GPS reading from this device."
                        : "No vehicle position is shown until this device supplies a real GPS reading."}
                </span>
            </div>
            <ol className="driver-route-stop-list">
                {stops.map((stop, index) => (
                    <li key={stop.id ?? `${stop.student_id}-${index}`}>
                        <span><strong>Stop {stop.sequence_number ?? index + 1}</strong> · Student #{stop.student_id}</span>
                        <span>{stop.planned_time ? String(stop.planned_time).slice(0, 5) : "Time not set"}</span>
                    </li>
                ))}
            </ol>
            <p className="tracking-map-attribution">
                Map data © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap contributors</a>.
            </p>
        </section>
    );
}
