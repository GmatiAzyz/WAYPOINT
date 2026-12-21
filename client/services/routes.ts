import { api } from "@/lib/axios-config";
import type { Coordinates } from "@/components/customer/LocationAutocomplete";

export type ListingFilters = {
  origin?: string;
  destination?: string;
  date?: string;
  serviceType?: "ride" | "delivery";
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
  status: "active" | "paused" | "full" | "expired";
  createdAt?: string;
  provider: {
    _id: string;
    firstName: string;
    lastName: string;
    providerType?: string;
    verificationStatus: "unverified" | "verified";
    rating?: number;
    totalReviews?: number;
    completedTrips?: number;
    vehicle?: string;
    vehicleType?: string;
  };
};

export type ListingStatus = Extract<
  ApiListing["status"],
  "active" | "paused" | "full"
>;
export type ContactMethod = "whatsapp" | "call";

type ContactResponse = {
  counted: boolean;
  tel: string;
};

export const getRoutes = async (
  filters?: ListingFilters,
): Promise<ApiListing[]> => {
  const response = await api.get<ApiListing[]>("/listings", {
    params: filters,
  });
  return response.data;
};

export const getMyRoutes = async (): Promise<ApiListing[]> => {
  const response = await api.get<ApiListing[]>("/listings/my");
  return response.data;
};

export const updateListingStatus = async (
  listingId: string,
  status: ListingStatus,
): Promise<ApiListing> => {
  const response = await api.put<ApiListing>(`/listings/${listingId}`, {
    status,
  });
  return response.data;
};

export const contactListing = async (
  listingId: string,
  method: ContactMethod,
): Promise<ContactResponse> => {
  const response = await api.post<ContactResponse>(
    `/listings/${listingId}/contact`,
    { method },
  );
  return response.data;
};
