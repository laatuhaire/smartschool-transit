import "./TrackingMap.css";

const UGANDA_OVERVIEW = { latitude: 1.3733, longitude: 32.2903 };

export default function TrackingMap({ location, isStale, schoolLocation }) {
    const hasPosition = Number.isFinite(Number(location?.latitude)) &&
        Number.isFinite(Number(location?.longitude)) &&
        location?.latitude !== null &&
        location?.longitude !== null;

    const hasSchoolLocation = Number.isFinite(Number(schoolLocation?.latitude)) &&
        Number.isFinite(Number(schoolLocation?.longitude)) &&
        schoolLocation?.latitude !== null &&
        schoolLocation?.longitude !== null;

    const mapCenter = hasPosition
        ? { latitude: Number(location.latitude), longitude: Number(location.longitude) }
        : hasSchoolLocation
            ? { latitude: Number(schoolLocation.latitude), longitude: Number(schoolLocation.longitude) }
            : UGANDA_OVERVIEW;

    const latitude = mapCenter.latitude;
    const longitude = mapCenter.longitude;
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
                            : hasSchoolLocation
                                ? `School-area map centred on ${schoolLocation.name || "the registered school location"}. The vehicle will appear here after its driver shares a GPS position.`
                                : "School location is not configured yet; showing a Uganda overview until a school location or vehicle GPS position is available."}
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
                    : hasSchoolLocation
                        ? ` School coordinates: ${latitude.toFixed(6)}, ${longitude.toFixed(6)}.`
                        : " No vehicle marker is shown until a real GPS reading arrives."}
            </p>
        </section>
    );
}
