import "./TrackingMap.css";

const UGANDA_OVERVIEW = { latitude: 1.3733, longitude: 32.2903 };
const MAP_PADDING = 0.045;

function mercatorY(latitude) {
    const radians = Math.max(-85, Math.min(85, latitude)) * Math.PI / 180;
    return Math.log(Math.tan(Math.PI / 4 + radians / 2));
}

export default function TrackingMap({ location, isStale, schoolLocation }) {
    const hasPosition = Number.isFinite(Number(location?.latitude)) &&
        Number.isFinite(Number(location?.longitude)) &&
        location?.latitude !== null &&
        location?.longitude !== null;

    const hasSchoolLocation = Number.isFinite(Number(schoolLocation?.latitude)) &&
        Number.isFinite(Number(schoolLocation?.longitude)) &&
        schoolLocation?.latitude !== null &&
        schoolLocation?.longitude !== null;

    // Keep the map viewport anchored to the school. GPS updates move only the
    // overlay marker, so the OpenStreetMap iframe is not reloaded every 10 seconds.
    const mapCenter = hasSchoolLocation
        ? { latitude: Number(schoolLocation.latitude), longitude: Number(schoolLocation.longitude) }
        : UGANDA_OVERVIEW;

    const north = mapCenter.latitude + MAP_PADDING;
    const south = mapCenter.latitude - MAP_PADDING;
    const west = mapCenter.longitude - MAP_PADDING;
    const east = mapCenter.longitude + MAP_PADDING;
    const bounds = [west, south, east, north]
        .map(value => value.toFixed(6)).join("%2C");
    const mapUrl = `https://www.openstreetmap.org/export/embed.html?bbox=${bounds}&layer=mapnik`;

    const markerX = hasPosition
        ? ((Number(location.longitude) - west) / (east - west)) * 100
        : null;
    const markerY = hasPosition
        ? ((mercatorY(north) - mercatorY(Number(location.latitude))) /
            (mercatorY(north) - mercatorY(south))) * 100
        : null;
    const markerVisible = hasPosition &&
        markerX >= 0 && markerX <= 100 &&
        markerY >= 0 && markerY <= 100;

    return (
        <section className="tracking-map-section" aria-label="Vehicle location map">
            <div className="tracking-map-heading">
                <div>
                    <h3>Vehicle location map</h3>
                    <p className="muted">
                        {hasPosition
                            ? "The vehicle marker follows genuine GPS readings on this map without reloading the map."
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
                {markerVisible && (
                    <div
                        className={`tracking-vehicle-marker ${isStale ? "is-stale" : ""}`}
                        style={{ left: `${markerX}%`, top: `${markerY}%` }}
                        role="img"
                        aria-label={isStale ? "Last known vehicle position, GPS is stale" : "Latest vehicle GPS position"}
                        title={isStale ? "Last known position — GPS is stale" : "Latest GPS position"}
                    >
                        <span />
                    </div>
                )}
                {hasPosition && !markerVisible && (
                    <div className="tracking-map-outside">
                        Vehicle position is outside this school-area view. Open the coordinates below to inspect it.
                    </div>
                )}
            </div>
            <p className="tracking-map-attribution">
                Map data © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap contributors</a>.
                {hasPosition
                    ? ` Latest genuine GPS position: ${Number(location.latitude).toFixed(6)}, ${Number(location.longitude).toFixed(6)}.`
                    : hasSchoolLocation
                        ? ` School coordinates: ${mapCenter.latitude.toFixed(6)}, ${mapCenter.longitude.toFixed(6)}.`
                        : " No vehicle marker is shown until a real GPS reading arrives."}
            </p>
        </section>
    );
}
