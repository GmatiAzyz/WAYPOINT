"use client";

import { useEffect } from "react";
import { LngLatBounds, type Map as MapLibreMap } from "maplibre-gl";
import type { Route } from "@/types/route";

type SelectedRouteProps = {
  map: MapLibreMap;
  route: Route | null;
};

const SOURCE_ID = "selected-route";
const LAYER_ID = "selected-route-line";

export default function SelectedRoute({ map, route }: SelectedRouteProps) {
  useEffect(() => {
    const removeRoute = () => {
      if (map.getLayer(LAYER_ID)) {
        map.removeLayer(LAYER_ID);
      }

      if (map.getSource(SOURCE_ID)) {
        map.removeSource(SOURCE_ID);
      }
    };

    const drawRoute = () => {
      removeRoute();

      if (!route?.geometry || route.geometry.length < 2) return;

      map.addSource(SOURCE_ID, {
        type: "geojson",
        data: {
          type: "Feature",
          properties: {},
          geometry: {
            type: "LineString",
            coordinates: route.geometry,
          },
        },
      });

      map.addLayer({
        id: LAYER_ID,
        type: "line",
        source: SOURCE_ID,
        layout: {
          "line-join": "round",
          "line-cap": "round",
        },
        paint: {
          "line-color": "#C58A36",
          "line-width": 4,
          "line-opacity": 0.95,
        },
      });

      const bounds = new LngLatBounds();

      route.geometry.forEach((coordinate) => {
        bounds.extend(coordinate);
      });

      map.fitBounds(bounds, {
        padding: 80,
        maxZoom: 13,
        duration: 800,
      });
    };

    if (map.isStyleLoaded()) {
      drawRoute();
    } else {
      map.once("load", drawRoute);
    }

    return () => {
      map.off("load", drawRoute);
      removeRoute();
    };
  }, [map, route]);

  return null;
}
