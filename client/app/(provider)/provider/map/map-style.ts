import type { Map as MapLibreMap, AllPaintProperties } from "maplibre-gl";

const mapStyle = "https://tiles.openfreemap.org/styles/liberty";

const colors = {
  // Land
  land: "#FFFFFF",
  residential: "#F1F5EC",

  // Nature
  park: "#C6DFB8",
  parkOutline: "#A8C99A",
  forest: "#91BB83",
  wetland: "#B8D9C4",
  sand: "#F3E5C5",

  // Water
  water: "#B9DCE8",
  waterway: "#7DBBCB",

  // Local streets
  road: "#FFFFFF",
  roadCasing: "#D6E1D1",

  // Secondary roads
  secondaryRoad: "#FFFFFF",
  secondaryCasing: "#C9D9C4",

  // Primary roads
  mainRoad: "#E6A735",
  mainRoadCasing: "#F3D69B",

  // Highways
  highway: "#24563B",
  highwayCasing: "#A6C49B",

  // Buildings
  building: "#E5EDE0",
  buildingOutline: "#C9D8C2",

  // Typography
  label: "#26392E",
  secondaryLabel: "#526C57",
  waterLabel: "#427F91",

  // Boundaries
  boundary: "#C0D2B9",
  majorBoundary: "#789A70",
};

export function applyWaypointMapStyle(map: MapLibreMap) {
  const set = (
    layer: string,
    property: keyof AllPaintProperties,
    value: unknown,
  ) => {
    if (map.getLayer(layer)) {
      map.setPaintProperty(layer, property, value as never);
    }
  };

  const setMany = (
    layers: string[],
    property: keyof AllPaintProperties,
    value: unknown,
  ) => {
    layers.forEach((layer) => set(layer, property, value));
  };

  const hide = (layers: string[]) => {
    layers.forEach((layer) => {
      if (map.getLayer(layer)) {
        map.setLayoutProperty(layer, "visibility", "none");
      }
    });
  };

  // Remove raster imagery for a clean vector map
  hide(["natural_earth"]);

  // Land
  set("background", "background-color", colors.land);
  set("landuse_residential", "fill-color", colors.residential);

  // Vegetation
  set("park", "fill-color", colors.park);
  set("park", "fill-outline-color", colors.parkOutline);
  set("park_outline", "line-color", colors.parkOutline);

  set("landcover_wood", "fill-color", colors.forest);
  set("landcover_grass", "fill-color", colors.park);
  set("landcover_ice", "fill-color", colors.residential);
  set("landcover_wetland", "fill-color", colors.wetland);
  set("landcover_sand", "fill-color", colors.sand);

  setMany(["landuse_cemetery", "landuse_pitch"], "fill-color", colors.park);

  setMany(
    ["landuse_track", "landuse_hospital", "landuse_school"],
    "fill-color",
    colors.residential,
  );

  // Water
  set("water", "fill-color", colors.water);

  setMany(
    ["waterway_river", "waterway_other", "waterway_tunnel"],
    "line-color",
    colors.waterway,
  );

  // Local streets
  setMany(
    [
      "road_minor",
      "road_service_track",
      "road_link",
      "road_path_pedestrian",
      "bridge_street",
      "bridge_service_track",
      "bridge_link",
      "tunnel_minor",
      "tunnel_service_track",
      "tunnel_link",
    ],
    "line-color",
    colors.road,
  );

  setMany(
    [
      "road_minor_casing",
      "road_service_track_casing",
      "road_link_casing",
      "bridge_street_casing",
      "bridge_service_track_casing",
      "bridge_link_casing",
      "tunnel_street_casing",
      "tunnel_service_track_casing",
      "tunnel_link_casing",
    ],
    "line-color",
    colors.roadCasing,
  );

  // Secondary roads
  setMany(
    [
      "road_secondary_tertiary",
      "bridge_secondary_tertiary",
      "tunnel_secondary_tertiary",
    ],
    "line-color",
    colors.secondaryRoad,
  );

  setMany(
    [
      "road_secondary_tertiary_casing",
      "bridge_secondary_tertiary_casing",
      "tunnel_secondary_tertiary_casing",
    ],
    "line-color",
    colors.secondaryCasing,
  );

  // Primary roads
  setMany(
    ["road_trunk_primary", "bridge_trunk_primary", "tunnel_trunk_primary"],
    "line-color",
    colors.mainRoad,
  );

  setMany(
    [
      "road_trunk_primary_casing",
      "bridge_trunk_primary_casing",
      "tunnel_trunk_primary_casing",
    ],
    "line-color",
    colors.mainRoadCasing,
  );

  // Highways
  setMany(
    [
      "road_motorway",
      "bridge_motorway",
      "tunnel_motorway",
      "road_motorway_link",
      "bridge_motorway_link",
      "tunnel_motorway_link",
    ],
    "line-color",
    colors.highway,
  );

  setMany(
    [
      "road_motorway_casing",
      "bridge_motorway_casing",
      "tunnel_motorway_casing",
      "road_motorway_link_casing",
      "bridge_motorway_link_casing",
      "tunnel_motorway_link_casing",
    ],
    "line-color",
    colors.highwayCasing,
  );

  // Buildings
  set("building", "fill-color", colors.building);
  set("building", "fill-outline-color", colors.buildingOutline);
  set("building-3d", "fill-extrusion-color", colors.building);

  // Boundaries
  set("boundary_3", "line-color", colors.boundary);
  set("boundary_2", "line-color", colors.majorBoundary);
  set("boundary_disputed", "line-color", colors.majorBoundary);

  // City and road labels
  [
    "label_city",
    "label_city_capital",
    "label_town",
    "label_village",
    "label_other",
    "label_state",
    "highway-name-major",
    "highway-name-minor",
  ].forEach((layer) => {
    set(layer, "text-color", colors.label);
    set(layer, "text-halo-color", colors.land);
    set(layer, "text-halo-width", 1.2);
  });

  // Water labels
  [
    "water_name_point_label",
    "water_name_line_label",
    "waterway_line_label",
  ].forEach((layer) => {
    set(layer, "text-color", colors.waterLabel);
    set(layer, "text-halo-color", colors.water);
    set(layer, "text-halo-width", 1);
  });

  // Remove unnecessary navigation clutter
  hide([
    "poi_r20",
    "poi_r7",
    "poi_r1",
    "poi_transit",
    "road_one_way_arrow",
    "road_one_way_arrow_opposite",
    "highway-shield-non-us",
    "highway-shield-us-interstate",
  ]);
}

export default mapStyle;
