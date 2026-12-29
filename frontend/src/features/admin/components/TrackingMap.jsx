import { useEffect, useMemo, useRef, useState } from "react";
import { createPracticeJourney, practiceVehiclePosition, readPracticeJourney } from "../../practice/practiceJourney";
import "./TrackingMap.css";

const UGANDA_OVERVIEW = [1.3733, 32.2903];
const LEAFLET_VERSION = "1.9.4";

export default function TrackingMap({ location, isStale, schoolLocation }) {
    const mapElementRef = useRef(null);
    const mapRef = useRef(null);
    const markerRef = useRef(null);
    const practiceMarkerRef = useRef(null);
    const [practiceJourneyState, setPracticeJourney] = useState(null);
    const [practiceNow, setPracticeNow] = useState(0);
    const practiceJourney = practiceJourneyState || createPracticeJourney(0);
    const [leafletReady, setLeafletReady] = useState(() => Boolean(window.L));
    const [mapError, setMapError] = useState("");

    const hasPosition = Number.isFinite(Number(location?.latitude)) &&
        Number.isFinite(Number(location?.longitude)) &&
        location?.latitude !== null &&
        location?.longitude !== null;
    const hasSchoolLocation = Number.isFinite(Number(schoolLocation?.latitude)) &&
        Number.isFinite(Number(schoolLocation?.longitude)) &&
        schoolLocation?.latitude !== null &&
        schoolLocation?.longitude !== null;

    const practiceOrigin = useMemo(() => hasSchoolLocation
        ? { latitude: Number(schoolLocation.latitude), longitude: Number(schoolLocation.longitude) }
        : null, [hasSchoolLocation, schoolLocation?.latitude, schoolLocation?.longitude]);
    const practicePosition = practiceOrigin && practiceJourney.status !== "ready"
        ? practiceVehiclePosition(practiceJourney, practiceOrigin, practiceNow)
        : null;

    useEffect(() => {
        const refreshPractice = () => setPracticeJourney(readPracticeJourney());
        queueMicrotask(() => {
            refreshPractice();
            setPracticeNow(Date.now());
        });
        window.addEventListener("storage", refreshPractice);
        let channel;
        if ("BroadcastChannel" in window) {
            channel = new BroadcastChannel("sst-practice-journey");
            channel.onmessage = refreshPractice;
        }
        const clock = window.setInterval(() => setPracticeNow(Date.now()), 500);
        return () => {
            window.removeEventListener("storage", refreshPractice);
            window.clearInterval(clock);
            channel?.close();
        };
    }, []);

    useEffect(() => {
        let cancelled = false;
        if (window.L) {
            queueMicrotask(() => {
                if (!cancelled) setLeafletReady(true);
            });
            return () => {
                cancelled = true;
            };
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
        const onLoad = () => {
            if (!cancelled && window.L) setLeafletReady(true);
        };
        const onError = () => {
            if (!cancelled) setMapError("The map library could not be loaded. Check the internet connection and try again.");
        };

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
        if (!leafletReady || !mapElementRef.current || mapRef.current) return undefined;

        const center = hasSchoolLocation
            ? [Number(schoolLocation.latitude), Number(schoolLocation.longitude)]
            : UGANDA_OVERVIEW;

        const map = window.L.map(mapElementRef.current, {
            zoomControl: true,
            scrollWheelZoom: true
        }).setView(center, hasSchoolLocation ? 13 : 7);

        window.L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
            maxZoom: 19,
            attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>'
        }).addTo(map);

        mapRef.current = map;

        return () => {
            map.remove();
            mapRef.current = null;
            markerRef.current = null;
            practiceMarkerRef.current = null;
        };
    }, [
        leafletReady,
        hasSchoolLocation,
        schoolLocation?.latitude,
        schoolLocation?.longitude
    ]);

    useEffect(() => {
        const map = mapRef.current;
        if (!map || !hasPosition) return;

        const point = [Number(location.latitude), Number(location.longitude)];
        if (!markerRef.current) {
            markerRef.current = window.L.circleMarker(point, {
                radius: 9,
                color: "#ffffff",
                weight: 3,
                fillColor: isStale ? "#a66a16" : "#087f8c",
                fillOpacity: 1
            }).addTo(map);
        } else {
            markerRef.current.setLatLng(point);
            markerRef.current.setStyle({
                fillColor: isStale ? "#a66a16" : "#087f8c"
            });
        }

        map.panTo(point, { animate: true, duration: 0.4 });
    }, [leafletReady, hasPosition, location?.latitude, location?.longitude, isStale]);
    useEffect(() => {
        const map = mapRef.current;
        if (!map || !leafletReady) return;

        if (!practicePosition) {
            if (practiceMarkerRef.current) {
                map.removeLayer(practiceMarkerRef.current);
                practiceMarkerRef.current = null;
            }
            return;
        }

        const point = [Number(practicePosition.latitude), Number(practicePosition.longitude)];
        if (!practiceMarkerRef.current) {
            practiceMarkerRef.current = window.L.circleMarker(point, {
                radius: 8,
                color: "#6d28d9",
                weight: 3,
                dashArray: "4 3",
                fillColor: "#a78bfa",
                fillOpacity: 0.95
            }).addTo(map).bindTooltip("Simulated vehicle position");
        } else {
            practiceMarkerRef.current.setLatLng(point);
        }

        if (!hasPosition) map.panTo(point, { animate: true, duration: 0.35 });
    }, [leafletReady, practicePosition?.latitude, practicePosition?.longitude, hasPosition]);


    const mapCenterLabel = hasSchoolLocation
        ? `School area centred on ${schoolLocation.name || "the registered school location"}.`
        : "Showing the Uganda overview until the school or vehicle location is available.";

    return (
        <section className="tracking-map-section" aria-label="Live vehicle location map">
            <div className="tracking-map-heading">
                <div>
                    <h3>Live vehicle location map</h3>
                    <p className="muted">
                        {hasPosition
                            ? "The solid marker follows genuine device GPS. A separate purple marker shows the practice vehicle when Presentation demonstration mode is active."
                            : mapCenterLabel}
                    </p>
                </div>
                <span className={`tracking-map-state ${hasPosition ? (isStale ? "is-stale" : "is-live") : "is-waiting"}`}>
                    {hasPosition ? (isStale ? "Last position is stale" : "GPS position received") : "Waiting for GPS"}
                </span>
            </div>
            <div className="tracking-map-frame" ref={mapElementRef}>
                {!leafletReady && (
                    <div className="tracking-map-loading">
                        {mapError || "Loading live map..."}
                    </div>
                )}
            </div>
            <p className="tracking-map-attribution">
                Map data &copy; OpenStreetMap contributors.
                {practicePosition ? ` Simulated vehicle position: ${Number(practicePosition.latitude).toFixed(6)}, ${Number(practicePosition.longitude).toFixed(6)} (separate from genuine GPS).` : ""}
                {hasPosition
                    ? ` Latest genuine GPS position: ${Number(location.latitude).toFixed(6)}, ${Number(location.longitude).toFixed(6)}.`
                    : hasSchoolLocation
                        ? ` School coordinates: ${Number(schoolLocation.latitude).toFixed(6)}, ${Number(schoolLocation.longitude).toFixed(6)}.`
                        : " No vehicle marker is shown until a real GPS reading arrives."}
            </p>
        </section>
    );
}
