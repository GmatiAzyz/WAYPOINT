import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  try {
    const apiKey = process.env.ORS_API_KEY;

    if (!apiKey) {
      return NextResponse.json(
        { error: "Location service is not configured." },
        { status: 500 },
      );
    }

    const query = request.nextUrl.searchParams.get("q")?.trim();

    if (!query || query.length < 2) {
      return NextResponse.json({ features: [] });
    }

    if (query.length > 100) {
      return NextResponse.json(
        { error: "Search query is too long." },
        { status: 400 },
      );
    }

    const params = new URLSearchParams({
      api_key: apiKey,
      text: query,
      "boundary.country": "TN",
      size: "6",
    });

    const orsResponse = await fetch(
      `https://api.heigit.org/pelias/v1/autocomplete?${params.toString()}`,
      {
        method: "GET",
        headers: {
          Accept: "application/json",
        },
        cache: "no-store",
      },
    );

    const responseText = await orsResponse.text();

    console.log("ORS status:", orsResponse.status);
    console.log("ORS response:", responseText.slice(0, 1000));

    let data;

    try {
      data = JSON.parse(responseText);
    } catch {
      return NextResponse.json(
        { error: "Location provider returned an invalid response." },
        { status: 502 },
      );
    }

    if (!orsResponse.ok) {
      console.error("ORS geocoding error:", data);

      return NextResponse.json(
        { error: "Could not search for locations." },
        { status: orsResponse.status >= 500 ? 502 : orsResponse.status },
      );
    }

    const features = Array.isArray(data.features)
      ? data.features
          .filter((feature: any) => {
            const coordinates = feature.geometry?.coordinates;

            return (
              Array.isArray(coordinates) &&
              coordinates.length >= 2 &&
              Number.isFinite(coordinates[0]) &&
              Number.isFinite(coordinates[1])
            );
          })
          .map((feature: any) => {
            const properties = feature.properties ?? {};
            const [lng, lat] = feature.geometry.coordinates;

            return {
              id: feature.properties?.id ?? feature.properties?.gid,
              name: properties.name ?? properties.label ?? "Unknown location",
              label: properties.label ?? properties.name ?? "Unknown location",
              context: [
                properties.locality,
                properties.region,
                properties.country,
              ]
                .filter(Boolean)
                .join(", "),
              coordinates: {
                lat,
                lng,
              },
            };
          })
      : [];

    return NextResponse.json({ features });
  } catch (error) {
    console.error("Location autocomplete failed:", error);

    return NextResponse.json(
      { error: "An unexpected error occurred while searching locations." },
      { status: 500 },
    );
  }
}
