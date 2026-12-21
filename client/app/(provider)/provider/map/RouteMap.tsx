"use client";

import { useEffect, useRef, useState } from "react";
import * as maplibregl from "maplibre-gl";
import { setWorkerUrl } from "maplibre-gl";
import mapStyle, { applyWaypointMapStyle } from "./map-style";

setWorkerUrl(
  new URL(
    "maplibre-gl/dist/maplibre-gl-worker.mjs",
    import.meta.url,
  ).toString(),
);

type RouteMapProps = {
  onMapLoad?: (map: maplibregl.Map) => void;
  className?: string;
};

export default function RouteMap({ onMapLoad, className }: RouteMapProps) {
  const mapContainer = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!mapContainer.current) return;

    const map = new maplibregl.Map({
      container: mapContainer.current,
      style: mapStyle,
      center: [10.15, 36.75],
      zoom: 7.8,
      minZoom: 5,
      maxZoom: 16,
      attributionControl: {},
      pitchWithRotate: false,
      dragRotate: false,
    });

    map.on("style.load", () => {
      applyWaypointMapStyle(map);
    });
    map.addControl(
      new maplibregl.NavigationControl({
        showCompass: false,
        visualizePitch: false,
      }),
      "top-right",
    );

    const handleLoad = () => {
      onMapLoad?.(map);
    };

    map.on("load", handleLoad);

    return () => {
      map.off("load", handleLoad);
      map.remove();
    };
  }, [onMapLoad]);

  return (
    <div
      ref={mapContainer}
      className={className ?? "h-full min-h-100 w-full overflow-hidden"}
    />
  );
}
