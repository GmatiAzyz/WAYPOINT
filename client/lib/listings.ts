import { api } from "@/lib/axios-config";
import type { Route, Coordinates } from "@/types/route";

export type ListingFilters = {
  origin?: string;
  destination?: string;
  date?: string;
  serviceType?: "ride" | "delivery";
};

type ApiProvider = {
  firstName: string;
  lastName: string;
  verificationStatus: "unverified" | "verified";
  rating: number;
  totalReviews: number;
  completedTrips: number;
  vehicle?: string;
  vehicleType?: "Car" | "Bike" | "Van";
};

export type ApiListing = {
  _id: string;
  serviceType: "ride" | "delivery";
  origin: string;
  destination: string;
  departureDate: string;
  departureTime: string;
  price: number;
  availableSeats?: number;
  maxWeightKg?: number;
  availableCapacity?: number;
  duration?: number;
  originCoordinates?: Coordinates;
  destinationCoordinates?: Coordinates;
  geometry?: {
    type: "LineString";
    coordinates: [number, number][];
  };
  notes?: string;
  provider: ApiProvider;
};

export const getRoutes = async (
  filters?: ListingFilters,
): Promise<ApiListing[]> => {
  const response = await api.get<ApiListing[]>("/listings", {
    params: filters,
  });

  return response.data;
};

function formatDate(dateValue: string): string {
  const date = new Date(dateValue);

  if (Number.isNaN(date.getTime())) return "Date unavailable";

  const formatter = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Africa/Tunis",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });

  const dateKey = formatter.format(date);
  const todayKey = formatter.format(new Date());

  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const tomorrowKey = formatter.format(tomorrow);

  if (dateKey === todayKey) return "Today";
  if (dateKey === tomorrowKey) return "Tomorrow";

  return new Intl.DateTimeFormat("en-TN", {
    timeZone: "Africa/Tunis",
    day: "numeric",
    month: "short",
  }).format(date);
}

function formatDuration(minutes?: number): string {
  if (!minutes || minutes <= 0) return "Not specified";

  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;

  if (hours === 0) return `${remainingMinutes}m`;
  if (remainingMinutes === 0) return `${hours}h`;

  return `${hours}h ${remainingMinutes}m`;
}

function formatAvailability(listing: ApiListing): string {
  if (listing.serviceType === "ride") {
    const seats = listing.availableSeats;

    if (seats === undefined) return "Availability not specified";

    return `${seats} ${seats === 1 ? "seat" : "seats"} available`;
  }

  if (listing.maxWeightKg !== undefined) {
    return `Packages up to ${listing.maxWeightKg} kg`;
  }

  return "Delivery capacity not specified";
}

export function mapListingToRoute(listing: ApiListing): Route {
  const providerName =
    `${listing.provider.firstName} ${listing.provider.lastName}`.trim();

  const initials = providerName
    .split(/\s+/)
    .filter(Boolean)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return {
    id: listing._id,
    type: listing.serviceType,

    from: listing.origin,
    to: listing.destination,

    originCoordinates: listing.originCoordinates ?? null,
    destinationCoordinates: listing.destinationCoordinates ?? null,

    geometry: listing.geometry?.coordinates,

    date: formatDate(listing.departureDate),
    time: listing.departureTime,
    duration: formatDuration(listing.duration),

    price: listing.price,
    priceLabel: listing.serviceType === "ride" ? "per seat" : "per delivery",

    availability: formatAvailability(listing),

    provider: {
      name: providerName || "Provider",
      rating: listing.provider.rating ?? 0,
      trips: listing.provider.completedTrips ?? 0,
      vehicle: listing.provider.vehicle,
      vehicleType: listing.provider.vehicleType,
      verified: listing.provider.verificationStatus === "verified",
      initials: initials || "P",
    },
  };
}
