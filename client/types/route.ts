export type Coordinates = {
  lat: number;
  lng: number;
};

export type Provider = {
  name: string;
  rating: number;
  trips: number;
  vehicle?: string;
  vehicleType?: string;
  verified: boolean;
  phone?: string;
  initials: string;
  photo?: string;
};

export type Route = {
  id: string;
  type: "ride" | "delivery";

  from: string;
  to: string;

  originCoordinates?: Coordinates | null;
  destinationCoordinates?: Coordinates | null;

  geometry?: [number, number][];

  date: string;
  time: string;
  duration: string;

  price: number;
  priceLabel: string;
  availability: string;

  provider: Provider;
};


export type ApiListing = {
  _id: string;
  serviceType: "ride" | "delivery";

  origin: string;
  destination: string;

  originCoordinates?: Coordinates | null;
  destinationCoordinates?: Coordinates | null;

  geometry?: {
    type: "LineString";
    coordinates: [number, number][];
  };

  departureDate: string;
  departureTime: string;
  duration?: number;

  price: number;

  availableSeats?: number;
  maxWeightKg?: number;
  availableCapacity?: number;

  notes?: string;
  status: "active" | "paused" | "full" | "expired";

  provider: {
    _id?: string;
    firstName: string;
    lastName: string;
    providerType?: string;
    verificationStatus: "unverified" | "verified";
    rating: number;
    totalReviews: number;
    completedTrips: number;
    vehicle?: string;
    vehicleType?: string;
  };
};
