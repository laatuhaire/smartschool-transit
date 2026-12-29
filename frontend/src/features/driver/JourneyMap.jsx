import { useEffect, useMemo, useRef, useState } from "react";
import "./JourneyMap.css";

const LEAFLET_VERSION = "1.9.4";
const UGANDA_CENTER = [1.3733, 32.2903];

function validPoint(point) {
    return Number.isFinite(Number(point?.latitude)) &&
        Number.isFinite(Number(point?.longitude)) &&
        point?.latitude !== null && point?.latitude !== undefined &&
        point?.longitude !== null && point?.longitude !== undefined &&
        Number(point.latitude) >= -90 && Number(point.latitude) <= 90 &&
        Number(point.longitude) >= -180 && Number(point.longitude) <= 180;
}

export default function JourneyMap({
    title = "Journey map",
    subtitle = "",
    origin = null,
    stops = [],
    vehiclePosition = null,
    vehicleLabel = "Vehicle",
    simulated = false,
    followVehicle = false,
    originLabel = "School / journey start",
    showOriginMarker = true
}) {
    const elementRef = useRef(null);
    const mapRef = useRef(null);
    const routeLayerRef = useRef(null);
    const vehicleMarkerRef = useRef(null);
    const [leafletReady, setLeafletReady] = useState(() => Boolean(window.L));
    const [mapError, setMapError] = useState("");

    const validStops = useMemo(
        () => stops.filter(validPoint).slice().sort((a, b) => Number(a.sequence_number || 0) - Number(b.sequence_number || 0)),
        [stops]
    );
    const hasOrigin = validPoint(origin);
    const hasVehicle = validPoint(vehiclePosition);
    const routeKey = validStops.map(stop => `${stop.id ?? stop.student_id ?? stop.sequence_number}:${Number(stop.latitude).toFixed(6)},${Number(stop.longitude).toFixed(6)}:${stop.outcome || ""}`).join("|") +
        (hasOrigin ? `|${Number(origin.latitude).toFixed(6)},${Number(origin.longitude).toFixed(6)}` : "");

    useEffect(() => {
        let cancelled = false;
        if (window.L) {
            queueMicrotask(() => { if (!cancelled) setLeafletReady(true); });
            return () => { cancelled = true; };
        }

        const styleId = "sst-leaflet-css";
        if (!document.getElementById(styleId)) {
            const link = document.createElement("link");
            link.id = styleId;
            link.rel = "stylesheet";
            link.href = `https://unpkg.com/leaflet@${LEAFLET_VERSION}/dist/leaflet.css`;
            document.head.appendChild(link);
        }

        let script = document.getElementById("sst-leaflet-js");
        const onLoad = () => { if (!cancelled && window.L) setLeafletReady(true); };
        const onError = () => { if (!cancelled) setMapError("The map could not load. Check the internet connection and refresh this page."); };
        if (!script) {
            script = document.createElement("script");
            script.id = "sst-leaflet-js";
            script.src = `https://unpkg.com/leaflet@${LEAFLET_VERSION}/dist/leaflet.js`;
            script.async = true;
            document.head.appendChild(script);
        }
        script.addEventListener("load", onLoad);
        script.addEventListener("error", onError);
        if (window.L) onLoad();
        return () => {
            cancelled = true;
            script.removeEventListener("load", onLoad);
            script.removeEventListener("error", onError);
        };
    }, []);

    useEffect(() => {
        if (!leafletReady || !elementRef.current || mapRef.current) return undefined;
        const initial = hasOrigin
            ? [Number(origin.latitude), Number(origin.longitude)]
            : validStops.length
                ? [Number(validStops[0].latitude), Number(validStops[0].longitude)]
                : hasVehicle
                    ? [Number(vehiclePosition.latitude), Number(vehiclePosition.longitude)]
                    : UGANDA_CENTER;
        const map = window.L.map(elementRef.current, { zoomControl: true, scrollWheelZoom: true }).setView(initial, hasOrigin || validStops.length || hasVehicle ? 14 : 7);
        window.L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
            maxZoom: 19,
            attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>'
        }).addTo(map);
        routeLayerRef.current = window.L.layerGroup().addTo(map);
        mapRef.current = map;
        return () => {
            map.remove();
            mapRef.current = null;
            routeLayerRef.current = null;
            vehicleMarkerRef.current = null;
        };
    }, [leafletReady]);

    useEffect(() => {
        const map = mapRef.current;
        const layer = routeLayerRef.current;
        if (!map || !layer) return;
        layer.clearLayers();

        const routePoints = [
            ...(hasOrigin ? [[Number(origin.latitude), Number(origin.longitude)]] : []),
            ...validStops.map(stop => [Number(stop.latitude), Number(stop.longitude)])
        ];
        if (routePoints.length > 1) {
            window.L.polyline(routePoints, {
                color: simulated ? "#7c3aed" : "#087f8c",
                weight: 5,
                opacity: 0.8,
                dashArray: simulated ? "9 8" : "7 7"
            }).addTo(layer);
        }
        if (hasOrigin && showOriginMarker) {
            window.L.circleMarker(routePoints[0], {
                radius: 7, color: "#ffffff", weight: 2,
                fillColor: "#174d73", fillOpacity: 1
            }).addTo(layer).bindTooltip(originLabel);
        }
        validStops.forEach((stop, index) => {
            const completed = Boolean(stop.outcome);
            const point = [Number(stop.latitude), Number(stop.longitude)];
            window.L.circleMarker(point, {
                radius: 8,
                color: "#ffffff",
                weight: 2,
                fillColor: completed ? "#16805d" : simulated ? "#7c3aed" : "#d97706",
                fillOpacity: 1
            }).addTo(layer).bindTooltip(`Stop ${stop.sequence_number || index + 1}: ${stop.label || stop.student || `Student #${stop.student_id ?? "—"}`}${stop.outcome ? ` · ${String(stop.outcome).replaceAll("_", " ")}` : ""}`);
        });

        const boundsPoints = [...routePoints];
        if (hasVehicle) boundsPoints.push([Number(vehiclePosition.latitude), Number(vehiclePosition.longitude)]);
        if (boundsPoints.length > 1) map.fitBounds(window.L.latLngBounds(boundsPoints), { padding: [28, 28], maxZoom: 15 });
        else if (boundsPoints.length === 1) map.setView(boundsPoints[0], 14);
    }, [leafletReady, routeKey, hasOrigin, origin?.latitude, origin?.longitude, validStops, simulated, originLabel, showOriginMarker]);

    useEffect(() => {
        const map = mapRef.current;
        if (!map || !leafletReady) return;
        if (!hasVehicle) {
            if (vehicleMarkerRef.current) {
                map.removeLayer(vehicleMarkerRef.current);
                vehicleMarkerRef.current = null;
            }
            return;
        }
        const point = [Number(vehiclePosition.latitude), Number(vehiclePosition.longitude)];
        if (!vehicleMarkerRef.current) {
            vehicleMarkerRef.current = window.L.circleMarker(point, {
                radius: 10,
                color: "#ffffff",
                weight: 3,
                fillColor: simulated ? "#9333ea" : "#087f8c",
                fillOpacity: 1
            }).addTo(map).bindTooltip(vehicleLabel);
        } else {
            vehicleMarkerRef.current.setLatLng(point);
            vehicleMarkerRef.current.setStyle({ fillColor: simulated ? "#9333ea" : "#087f8c" });
        }
        if (followVehicle) map.panTo(point, { animate: true, duration: 0.35 });
    }, [leafletReady, hasVehicle, vehiclePosition?.latitude, vehiclePosition?.longitude, simulated, vehicleLabel, followVehicle]);

    return (
        <section className="journey-map" aria-label={title}>
            <div className="journey-map-heading">
                <div>
                    <h3>{title}</h3>
                    {subtitle && <p>{subtitle}</p>}
                </div>
                <span className={`journey-map-key ${simulated ? "is-practice" : "is-real"}`}>
                    {simulated ? "Simulated journey" : "Real journey"}
                </span>
            </div>
            <div className="journey-map-frame" ref={elementRef}>
                {!leafletReady && <div className="journey-map-loading">{mapError || "Loading map..."}</div>}
                {leafletReady && !validStops.length && !hasOrigin && !hasVehicle && (
                    <div className="journey-map-loading">Waiting for route coordinates. The map will appear when approved stops are available.</div>
                )}
            </div>
            <div className="journey-map-legend">
                <span><i className={simulated ? "practice-dot" : "vehicle-dot"} /> {vehicleLabel}</span>
                <span><i className="stop-dot" /> Planned stop</span>
                <span><i className="complete-dot" /> Completed outcome</span>
                <span className="journey-map-attribution">Map © OpenStreetMap contributors. Route line connects planned stops; it is not a live traffic-aware road route.</span>
            </div>
        </section>
    );
}
