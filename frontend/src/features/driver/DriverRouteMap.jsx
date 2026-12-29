import { useMemo } from "react";
import JourneyMap from "./JourneyMap";
import "./DriverRouteMap.css";

function validPoint(point) {
    return Number.isFinite(Number(point?.latitude)) &&
        Number.isFinite(Number(point?.longitude)) &&
        point?.latitude !== null && point?.latitude !== undefined &&
        point?.longitude !== null && point?.longitude !== undefined;
}

export default function DriverRouteMap({ routeStops = [], gpsLocation, tripState, schoolLocation = null }) {
    const stops = useMemo(() => routeStops
        .filter(validPoint)
        .slice()
        .sort((a, b) => Number(a.sequence_number) - Number(b.sequence_number)), [routeStops]);
    const mapStops = useMemo(() => stops.map((stop, index) => ({ ...stop, sequence_number: stop.sequence_number ?? index + 1 })), [stops]);
    const origin = validPoint(schoolLocation) ? schoolLocation : null;
    const directionsPoints = [ ...(validPoint(gpsLocation) ? [gpsLocation] : origin ? [origin] : []), ...stops ];
    const directionsRoute = directionsPoints.map(point => `${Number(point.latitude).toFixed(6)},${Number(point.longitude).toFixed(6)}`).join(";");
    const directionsUrl = directionsPoints.length > 1
        ? `https://www.openstreetmap.org/directions?engine=fossgis_osrm_car&route=${encodeURIComponent(directionsRoute)}`
        : null;

    if (!stops.length) {
        return (
            <section className="subsection driver-route-map">
                <h3>Live journey map</h3>
                <p className="muted">The approved route does not yet contain usable pickup coordinates. Ask transport management to review the route.</p>
            </section>
        );
    }

    return (
        <section className="subsection driver-route-map" aria-label="Driver live journey map">
            <JourneyMap
                title="Live journey map"
                subtitle={tripState === "in_progress"
                    ? "Follow the planned pickup sequence. The vehicle marker follows genuine GPS from this device when GPS sharing is enabled."
                    : "Review the approved pickup sequence before departure. The genuine vehicle marker appears when GPS sharing is enabled."}
                origin={origin}
                originLabel="School / journey start"
                stops={mapStops}
                vehiclePosition={gpsLocation}
                vehicleLabel="Genuine device GPS"
                simulated={false}
                followVehicle={Boolean(gpsLocation)}
            />
            {directionsUrl && <p className="driver-route-map-actions"><a href={directionsUrl} target="_blank" rel="noreferrer">Open road directions for this route</a></p>}
            <p className="muted small-text">
                The route line connects approved stop coordinates; it is not a live traffic-aware road route. Use the map as guidance and follow road safety rules.
            </p>
        </section>
    );
}
