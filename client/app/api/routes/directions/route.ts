import { NextRequest, NextResponse } from "next/server";

type Coordinates = {
  lat: number;
  lng: number;
};

function isValidCoordinates(value: unknown): value is Coordinates {
  if (!value || typeof value !== "object") return false;

  const coordinates = value as Record<string, unknown>;

  return (
    typeof coordinates.lat === "number" &&
    typeof coordinates.lng === "number" &&
    Number.isFinite(coordinates.lat) &&
    Number.isFinite(coordinates.lng) &&
    coordinates.lat >= -90 &&
    coordinates.lat <= 90 &&
    coordinates.lng >= -180 &&
    coordinates.lng <= 180
  );
}

export async function POST(request: NextRequest) {
  try {
    const apiKey = process.env.ORS_API_KEY;

    if (!apiKey) {
      return NextResponse.json(
        { error: "Routing service is not configured." },
        { status: 500 },
      );
    }

    const body = await request.json();
    const { origin, destination } = body;

    if (!isValidCoordinates(origin) || !isValidCoordinates(destination)) {
      return NextResponse.json(
        { error: "Valid origin and destination coordinates are required." },
        { status: 400 },
      );
    }

    const orsResponse = await fetch(
      "https://api.heigit.org/openrouteservice/v2/directions/driving-car/geojson",
      {
        method: "POST",
        headers: {
          Authorization: apiKey,
          "Content-Type": "application/json",
          Accept: "application/geo+json",
        },
        body: JSON.stringify({
          coordinates: [
            [origin.lng, origin.lat],
            [destination.lng, destination.lat],
          ],
          preference: "shortest",
          units: "km",
          instructions: false,
        }),
        cache: "no-store",
      },
    );

    const data = await orsResponse.json();

    if (!orsResponse.ok) {
      console.error("ORS error:", data);

      return NextResponse.json(
        { error: "Could not calculate the road route." },
        { status: orsResponse.status >= 500 ? 502 : orsResponse.status },
      );
    }

    const feature = data.features?.[0];
    const coordinates = feature?.geometry?.coordinates;
    const summary = feature?.properties?.summary;

    if (
      !Array.isArray(coordinates) ||
      coordinates.length < 2 ||
      typeof summary?.distance !== "number" ||
      typeof summary?.duration !== "number"
    ) {
      return NextResponse.json(
        { error: "The routing service returned an invalid route." },
        { status: 502 },
      );
    }

    return NextResponse.json({
      geometry: coordinates,
      distance: summary.distance,
      duration: summary.duration,
    });
  } catch (error) {
    console.error("Route calculation failed:", error);

    return NextResponse.json(
      { error: "An unexpected error occurred while calculating the route." },
      { status: 500 },
    );
  }
}
