"use client";

import { useEffect } from "react";
import type { Map as MapLibreMap, Marker as MapLibreMarker } from "maplibre-gl";
import * as maplibregl from "maplibre-gl";
import type { Route } from "@/types/route";

type MapMarkersProps = {
  map: MapLibreMap;
  routes: Route[];
  selectedRouteId: string | null;
};

function hasCoordinates(
  coordinates: Route["originCoordinates"],
): coordinates is NonNullable<Route["originCoordinates"]> {
  return (
    coordinates != null &&
    Number.isFinite(coordinates.lat) &&
    Number.isFinite(coordinates.lng)
  );
}

function createSvgIcon(route: Route): SVGSVGElement {
  const namespace = "http://www.w3.org/2000/svg";

  const svg = document.createElementNS(namespace, "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("width", "20");
  svg.setAttribute("height", "20");
  svg.setAttribute("fill", "none");
  svg.setAttribute("stroke", "currentColor");
  svg.setAttribute("stroke-width", "1.8");
  svg.setAttribute("stroke-linecap", "round");
  svg.setAttribute("stroke-linejoin", "round");
  svg.setAttribute("aria-hidden", "true");

  const addPath = (d: string) => {
    const path = document.createElementNS(namespace, "path");
    path.setAttribute("d", d);
    svg.appendChild(path);
  };

  const addCircle = (cx: number, cy: number, r: number) => {
    const circle = document.createElementNS(namespace, "circle");
    circle.setAttribute("cx", String(cx));
    circle.setAttribute("cy", String(cy));
    circle.setAttribute("r", String(r));
    svg.appendChild(circle);
  };

  if (route.type === "delivery") {
    addPath(
      "M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z",
    );
    addPath("m3.3 7 8.7 5 8.7-5M12 22V12");
    return svg;
  }

  const vehicleType = route.provider.vehicleType;

  if (vehicleType === "Bike") {
    addCircle(5.5, 17.5, 3.5);
    addCircle(18.5, 17.5, 3.5);
    addPath("M15 6h2l3 11.5M5.5 17.5l5-7 4 7h-9l4-7H7");
    return svg;
  }

  if (vehicleType === "Van") {
    addPath("M3 6h12v12H3zM15 10h4l3 4v4h-7z");
    addCircle(7.5, 18, 2);
    addCircle(18.5, 18, 2);
    return svg;
  }

  // Car is the fallback when vehicleType is missing.
  addPath("M5 17h14l1-6-2-5H6l-2 5 1 6Z");
  addPath("M4 11h16M7 17v2M17 17v2");
  addCircle(7.5, 14, 1);
  addCircle(16.5, 14, 1);

  return svg;
}

export default function MapMarkers({
  map,
  routes,
  selectedRouteId,
}: MapMarkersProps) {
  useEffect(() => {
    const markers: MapLibreMarker[] = [];
    const scalableElements: HTMLElement[] = [];

    const selectedRoute = routes.find((route) => route.id === selectedRouteId);

    const routesWithOrigins = routes.filter((route) =>
      hasCoordinates(route.originCoordinates),
    );

    const originGroups = selectedRoute
      ? hasCoordinates(selectedRoute.originCoordinates)
        ? [{ route: selectedRoute, count: 1 }]
        : []
      : Array.from(
          routesWithOrigins.reduce((groups, route) => {
            const key = `${route.originCoordinates!.lat},${route.originCoordinates!.lng}`;
            const existing = groups.get(key);

            if (existing) {
              existing.count += 1;
            } else {
              groups.set(key, { route, count: 1 });
            }

            return groups;
          }, new Map<string, { route: Route; count: number }>()),
          ([, group]) => group,
        );

    originGroups.forEach(({ route, count }) => {
      const isSelected = route.id === selectedRouteId;

      const element = document.createElement("div");
      const content = document.createElement("div");

      Object.assign(element.style, {
        width: "36px",
        height: "36px",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        cursor: "pointer",
      });

      Object.assign(content.style, {
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        width: "40px",
        height: "40px",
        borderRadius: "50%",
        background: isSelected ? "#477B5B" : "#F7F5EB",
        color: isSelected ? "#FFFFFF" : "#356348",
        border: isSelected ? "2px solid #FFFFFF" : "1px solid #D8D4C6",
        boxShadow: isSelected
          ? "0 0 0 3px rgba(71, 123, 91, 0.22), 0 5px 16px rgba(25, 52, 44, 0.24)"
          : "0 3px 12px rgba(25, 52, 44, 0.16), 0 1px 3px rgba(25, 52, 44, 0.10)",
        cursor: "pointer",
        boxSizing: "border-box",
        transformOrigin: "center center",
        transition:
          "transform 180ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 180ms ease",
      });

      content.appendChild(createSvgIcon(route));
      element.appendChild(content);

      if (count > 1) {
        const countBadge = document.createElement("span");

        countBadge.textContent = String(count);

        Object.assign(countBadge.style, {
          position: "absolute",
          top: "-3px",
          right: "-3px",
          minWidth: "17px",
          height: "17px",
          padding: "0 4px",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          borderRadius: "999px",
          background: "#E5A832",
          color: "#26392E",
          border: "2px solid #FFFFFF",
          fontSize: "10px",
          fontWeight: "700",
          lineHeight: "1",
          boxSizing: "border-box",
          zIndex: "2",
        });

        element.style.position = "relative";
        element.appendChild(countBadge);
      }

      scalableElements.push(content);

      const origin = route.originCoordinates!;

      const originMarker = new maplibregl.Marker({
        element,
        anchor: "center",
      })
        .setLngLat([origin.lng, origin.lat])
        .addTo(map);

      markers.push(originMarker);

      if (isSelected && hasCoordinates(route.destinationCoordinates)) {
        const destinationElement = document.createElement("div");

        Object.assign(destinationElement.style, {
          width: "13px",
          height: "13px",
          borderRadius: "50%",
          background: "#E5A832",
          border: "2px solid #F7F5EB",
          boxShadow: "0 2px 8px rgba(25, 52, 44, 0.22)",
        });

        const destination = route.destinationCoordinates;

        const destinationMarker = new maplibregl.Marker({
          element: destinationElement,
          anchor: "center",
        })
          .setLngLat([destination.lng, destination.lat])
          .addTo(map);

        markers.push(destinationMarker);
      }
    });

    const updateMarkerScale = () => {
      const zoom = map.getZoom();
      const scale = Math.min(1, Math.max(0.68, 0.68 + (zoom - 5) * 0.064));

      scalableElements.forEach((element) => {
        element.style.transform = `scale(${scale})`;
      });
    };

    map.on("zoom", updateMarkerScale);
    updateMarkerScale();

    return () => {
      map.off("zoom", updateMarkerScale);
      markers.forEach((marker) => marker.remove());
    };
  }, [map, routes, selectedRouteId]);

  return null;
}
