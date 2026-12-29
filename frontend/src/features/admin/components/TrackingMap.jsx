import "./TrackingMap.css";

const SCHOOL_FALLBACK = { latitude: -0.6, longitude: 30.65 };

export default function TrackingMap({ location, isStale }) {
    const hasPosition = Number.isFinite(Number(location?.latitude)) &&
        Number.isFinite(Number(location?.longitude)) &&
        location?.latitude !== null &&
        location?.longitude !== null;

    const latitude = hasPosition
        ? Number(location.latitude)
        : SCHOOL_FALLBACK.latitude;
    const longitude = hasPosition
        ? Number(location.longitude)
        : SCHOOL_FALLBACK.longitude;

    const padding = 0.018;
    const bounds = [
        longitude - padding,
        latitude - padding,
        longitude + padding,
        latitude + padding,
    ].map(value => value.toFixed(6)).join("%2C");

    const marker = hasPosition
        ? `&marker=${latitude.toFixed(6)}%2C${longitude.toFixed(6)}`
        : "";

    const mapUrl = `https://www.openstreetmap.org/export/embed.html?bbox=${bounds}&layer=mapnik${marker}`;

    return (
        <section className="tracking-map-section" aria-label="Vehicle location map">
            <div className="tracking-map-heading">
                <div>
                    <h3>Vehicle location map</h3>
                    <p className="muted">
                        {hasPosition
                            ? "Map centred on the latest GPS position received from the driver's device."
                            : "School-area map. The vehicle will appear here after its driver shares a GPS position."}
                    </p>
                </div>
                <span className={`tracking-map-state ${hasPosition ? (isStale ? "is-stale" : "is-live") : "is-waiting"}`}>
                    {hasPosition ? (isStale ? "Last position is stale" : "GPS position received") : "Waiting for GPS"}
                </span>
            </div>
            <div className="tracking-map-frame">
                <iframe
                    title="OpenStreetMap vehicle tracking map"
                    src={mapUrl}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                />
            </div>
            <p className="tracking-map-attribution">
                Map data © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap contributors</a>.
                {hasPosition
                    ? ` Position: ${latitude.toFixed(6)}, ${longitude.toFixed(6)}.`
                    : " No vehicle marker is shown until a real GPS reading arrives."}
            </p>
        </section>
    );
}
