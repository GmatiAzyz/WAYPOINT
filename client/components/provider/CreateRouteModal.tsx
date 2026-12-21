"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { FormEvent } from "react";
import type { Map as MapLibreMap } from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";

import {
  X,
  CarFront,
  Package,
  MapPin,
  CalendarDays,
  Clock3,
  Users,
  Weight,
  Banknote,
  Loader2,
  AlertCircle,
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
  Route as RouteIcon,
  ShieldCheck,
} from "lucide-react";

import { api } from "@/lib/axios-config";
import LocationAutocomplete, {
  type Coordinates,
} from "@/components/customer/LocationAutocomplete";

import RouteMap from "@/app/(provider)/provider/map/RouteMap";
import SelectedRoute from "@/app/(provider)/provider/map/SelectedRoute";
import MapMarkers from "@/app/(provider)/provider/map/MapMarkers";

import type { Route } from "@/types/route";
import type { ApiListing } from "@/services/routes";

type ServiceType = "ride" | "delivery";

type CreateRouteModalProps = {
  onClose: () => void;
  onCreated: (listing: ApiListing) => void;
  listing?: ApiListing;
};

type FormData = {
  serviceType: ServiceType;
  origin: string;
  destination: string;
  departureDate: string;
  departureTime: string;
  price: string;
  availableSeats: string;
  maxWeightKg: string;
  availableCapacity: string;
  notes: string;
};

type DirectionsResponse = {
  geometry: [number, number][];
  distance: number;
  duration: number;
  message?: string;
};

const initialForm: FormData = {
  serviceType: "ride",
  origin: "",
  destination: "",
  departureDate: "",
  departureTime: "",
  price: "",
  availableSeats: "1",
  maxWeightKg: "",
  availableCapacity: "",
  notes: "",
};

function getLocalDate() {
  const date = new Date();

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function getDateInputValue(value: string) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "";

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function formatDuration(seconds: number) {
  const minutes = Math.round(seconds / 60);

  if (minutes < 60) return `${minutes} min`;

  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;

  return remainingMinutes
    ? `${hours} hr ${remainingMinutes} min`
    : `${hours} hr`;
}

export default function CreateRouteModal({
  onClose,
  onCreated,
  listing,
}: CreateRouteModalProps) {
  const [form, setForm] = useState<FormData>(() =>
    listing
      ? {
          serviceType: listing.serviceType,
          origin: listing.origin,
          destination: listing.destination,
          departureDate: getDateInputValue(listing.departureDate),
          departureTime: listing.departureTime,
          price: String(listing.price),
          availableSeats: String(listing.availableSeats ?? 1),
          maxWeightKg: String(listing.maxWeightKg ?? ""),
          availableCapacity: String(listing.availableCapacity ?? ""),
          notes: listing.notes ?? "",
        }
      : initialForm,
  );
  const [step, setStep] = useState<1 | 2>(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [originCoordinates, setOriginCoordinates] =
    useState<Coordinates | null>(listing?.originCoordinates ?? null);

  const [destinationCoordinates, setDestinationCoordinates] =
    useState<Coordinates | null>(listing?.destinationCoordinates ?? null);

  const [map, setMap] = useState<MapLibreMap | null>(null);
  const [geometry, setGeometry] = useState<[number, number][] | undefined>();
  const [distance, setDistance] = useState<number | null>(null);
  const [duration, setDuration] = useState<number | null>(null);
  const [directionsLoading, setDirectionsLoading] = useState(false);
  const [directionsError, setDirectionsError] = useState<string | null>(null);

  const handleMapLoad = useCallback((loadedMap: MapLibreMap) => {
    setMap(loadedMap);
  }, []);

  // Build stable map preview data.
  // Unrelated form changes no longer recreate the map route.
  const previewRoute = useMemo<Route | null>(() => {
    if (!originCoordinates || !destinationCoordinates) return null;

    return {
      id: "create-route-preview",
      type: form.serviceType,
      from: form.origin,
      to: form.destination,
      originCoordinates,
      destinationCoordinates,
      geometry,
      date: "",
      time: "",
      duration: "Calculating",
      price: 0,
      priceLabel: "Not set",
      availability: "",
      provider: {
        name: "Preview",
        rating: 0,
        trips: 0,
        verified: false,
        initials: "P",
      },
    };
  }, [
    form.serviceType,
    form.origin,
    form.destination,
    originCoordinates,
    destinationCoordinates,
    geometry,
  ]);

  // Keep the routes array stable between renders.
  const previewRoutes = useMemo(
    () => (previewRoute ? [previewRoute] : []),
    [previewRoute],
  );

  // Get the road route from the existing WAYPOINT directions API.
  useEffect(() => {
    if (!originCoordinates || !destinationCoordinates) {
      setGeometry(undefined);
      setDistance(null);
      setDuration(null);
      setDirectionsError(null);
      setDirectionsLoading(false);
      return;
    }

    const controller = new AbortController();

    async function loadDirections() {
      setDirectionsLoading(true);
      setDirectionsError(null);
      setGeometry(undefined);
      setDistance(null);
      setDuration(null);

      try {
        const response = await fetch("/api/routes/directions", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            origin: originCoordinates,
            destination: destinationCoordinates,
          }),
          signal: controller.signal,
        });

        const result = (await response.json()) as DirectionsResponse;

        if (!response.ok) {
          throw new Error(result.message || "Unable to calculate this route.");
        }

        if (!Array.isArray(result.geometry) || result.geometry.length < 2) {
          throw new Error("The directions service returned an invalid route.");
        }

        setGeometry(result.geometry);
        setDistance(result.distance);
        setDuration(result.duration);
      } catch (err) {
        if (controller.signal.aborted) return;

        setDirectionsError(
          err instanceof Error
            ? err.message
            : "Unable to calculate this route.",
        );
      } finally {
        if (!controller.signal.aborted) {
          setDirectionsLoading(false);
        }
      }
    }

    void loadDirections();

    return () => controller.abort();
  }, [originCoordinates, destinationCoordinates]);

  function updateField<K extends keyof FormData>(field: K, value: FormData[K]) {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  }

  function handleServiceChange(serviceType: ServiceType) {
    setForm((previous) => ({
      ...previous,
      serviceType,
    }));

    setError(null);
  }

  function validateStepOne() {
    if (!form.origin.trim() || !form.destination.trim()) {
      setError("Please select both route locations.");
      return false;
    }

    if (!originCoordinates || !destinationCoordinates) {
      setError("Please select both locations from the search suggestions.");
      return false;
    }

    if (
      form.origin.trim().toLowerCase() === form.destination.trim().toLowerCase()
    ) {
      setError("Origin and destination must be different.");
      return false;
    }

    if (!form.departureDate || !form.departureTime) {
      setError("Please select a departure date and time.");
      return false;
    }

    const departure = new Date(
      `${form.departureDate}T${form.departureTime}:00`,
    );

    if (Number.isNaN(departure.getTime()) || departure <= new Date()) {
      setError("Please select a future departure date and time.");
      return false;
    }

    return true;
  }

  function handleContinue() {
    setError(null);

    if (!validateStepOne()) return;

    setStep(2);
  }

  function handleBack() {
    setError(null);
    setStep(1);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    if (!validateStepOne()) {
      setStep(1);
      return;
    }

    if (
      listing &&
      (!geometry || geometry.length < 2 || directionsLoading || directionsError)
    ) {
      setError(
        directionsError ||
          "Please wait for the road route to finish calculating before saving.",
      );
      return;
    }

    const price = Number(form.price);

    if (!Number.isFinite(price) || price < 0) {
      setError("Please enter a valid price.");
      return;
    }

    if (form.serviceType === "ride") {
      const seats = Number(form.availableSeats);

      if (!Number.isInteger(seats) || seats < 1 || seats > 100) {
        setError("Please enter between 1 and 100 available seats.");
        return;
      }
    }

    if (form.serviceType === "delivery") {
      const weight = Number(form.maxWeightKg);
      const capacity = Number(form.availableCapacity);

      if (
        !Number.isFinite(weight) ||
        weight <= 0 ||
        !Number.isFinite(capacity) ||
        capacity <= 0
      ) {
        setError("Please enter valid delivery weight and capacity.");
        return;
      }
    }

    const departure = new Date(
      `${form.departureDate}T${form.departureTime}:00`,
    );

    // Keep the existing API payload unchanged.
    const payload = {
      serviceType: form.serviceType,
      origin: form.origin.trim(),
      destination: form.destination.trim(),

      // Departure information
      departureDate: departure.toISOString(),
      departureTime: form.departureTime,

      // Route information
      originCoordinates,
      destinationCoordinates,

      ...(geometry &&
        geometry.length >= 2 && {
          geometry: {
            type: "LineString",
            coordinates: geometry,
          },
        }),

      ...(duration !== null && {
        duration: Math.max(1, Math.round(duration / 60)),
      }),

      // Pricing
      price,

      // Service-specific information
      ...(form.serviceType === "ride"
        ? {
            availableSeats: Number(form.availableSeats),
            ...(listing && { maxWeightKg: null, availableCapacity: null }),
          }
        : {
            ...(listing && { availableSeats: null }),
            maxWeightKg: Number(form.maxWeightKg),
            availableCapacity: Number(form.availableCapacity),
          }),

      // Optional notes (send an empty string when editing to clear old notes)
      ...(listing
        ? { notes: form.notes.trim() }
        : form.notes.trim() && { notes: form.notes.trim() }),
    };

    try {
      setLoading(true);

      const response = listing
        ? await api.put(`/listings/${listing._id}`, payload)
        : await api.post("/listings", payload);

      onCreated(response.data);
      onClose();
    } catch (err: any) {
      const status = err.response?.status;

      if (status === 401) {
        setError("Your session has expired. Please log in again.");
      } else if (status === 403) {
        setError("Only provider accounts can publish routes.");
      } else if (status === 402) {
        setError(
          err.response?.data?.message ||
            "Your trial has ended. Subscribe to publish listings.",
        );
      } else {
        setError(
          err.response?.data?.message ||
            "Something went wrong. Please try again.",
        );
      }
    } finally {
      setLoading(false);
    }
  }

  /*
   * Compact design tokens: shorter inputs, tighter labels.
   * These are the only "density" changes; hierarchy is preserved
   * through typography and color, not padding.
   */
  const inputClass =
    "w-full rounded-none border border-[#D5DED2] bg-white px-3 py-2.5 text-sm text-[#183D32] outline-none transition-all placeholder:text-[#A0AA9C] focus:border-[#315D49] focus:ring-2 focus:ring-[#315D49]/10 disabled:cursor-not-allowed disabled:bg-[#F0F2EA]";

  const labelClass =
    "mb-1.5 block text-[10px] font-bold tracking-[0.16em] text-[#718071]";

  const primaryButtonClass =
    "inline-flex items-center justify-center gap-2 border border-[#183D32] bg-[#183D32] px-5 py-2.5 text-xs font-bold text-[#F5F6ED] transition-all hover:border-[#315D49] hover:bg-[#315D49] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C58A36] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50";

  const secondaryButtonClass =
    "inline-flex items-center justify-center gap-2 border border-[#D5DED2] bg-transparent px-4 py-2.5 text-xs font-semibold text-[#657566] transition-all hover:border-[#315D49] hover:bg-[#E9EEE4] hover:text-[#183D32] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C58A36] disabled:cursor-not-allowed disabled:opacity-40";

  const departureLabel =
    form.departureDate && form.departureTime
      ? new Date(
          `${form.departureDate}T${form.departureTime}:00`,
        ).toLocaleString("en-GB", {
          day: "numeric",
          month: "short",
          year: "numeric",
          hour: "2-digit",
          minute: "2-digit",
        })
      : "Not scheduled yet";

  const capacityLabel =
    form.serviceType === "ride"
      ? `${form.availableSeats || "0"} available seats`
      : `${form.availableCapacity || "0"} capacity · ${form.maxWeightKg || "0"} kg max`;

  return (
    <div
      className="fixed inset-0 z-100 flex items-center justify-center bg-[#10251E]/75 p-2 backdrop-blur-md sm:p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !loading) {
          onClose();
        }
      }}
    >
      {/*
       * Modal shell: fixed height bound to the viewport (94dvh, capped at
       * 880px). Header / body / footer are distributed with flex so the
       * body never pushes anything outside the boundaries. No scrolling.
       */}
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="create-route-title"
        className="flex h-[min(880px,94dvh)] min-h-0 w-full max-w-362.5 flex-col overflow-hidden border border-[#315D49]/20 bg-[#F5F6ED] shadow-[0_30px_100px_rgba(0,0,0,0.35)]"
      >
        {/* Header — one compact horizontal row (~56px) */}
        <header className="relative flex shrink-0 items-center justify-between gap-4 bg-[#183D32] px-5 py-3 sm:px-7">
          <div className="flex min-w-0 items-center gap-3">
            <span className="flex size-8 shrink-0 items-center justify-center border border-[#D9A34B]/40 bg-[#D9A34B]/10">
              <RouteIcon size={15} className="text-[#D9A34B]" />
            </span>

            <div className="flex min-w-0 items-baseline gap-3">
              <h2
                id="create-route-title"
                className="shrink-0 text-lg font-semibold tracking-tight text-[#F5F6ED]"
              >
                {listing ? "Edit your route" : "Create a route"}
              </h2>

              <p className="hidden truncate text-xs text-[#B8C9BA] md:block">
                {listing
                  ? "Update your journey details on WAYPOINT."
                  : "Make your next journey available on WAYPOINT."}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            aria-label="Close modal"
            className="flex size-9 shrink-0 items-center justify-center border border-white/20 text-[#F5F6ED] transition-all hover:border-[#D9A34B] hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D9A34B] disabled:opacity-40"
          >
            <X size={17} />
          </button>

          <div className="absolute inset-x-0 bottom-0 h-px bg-linear-to-r from-transparent via-[#C58A36] to-transparent" />
        </header>

        {/* Body — grid fills the remaining height exactly */}
        <form onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col">
          <div className="grid min-h-0 flex-1 grid-cols-1 lg:grid-cols-[1.15fr_0.85fr]">
            {/*
             * Left column: step bar (shrink-0) → content (flex-1, min-h-0)
             * → footer (shrink-0). The footer owns reserved space at the
             * bottom and can never overlap the fields.
             */}
            <section className="flex min-h-0 flex-col px-5 py-4 sm:px-7">
              {/* Step progress — compact single row */}
              <div className="mb-4 flex shrink-0 items-center gap-3">
                <div className="flex items-center gap-2">
                  <span
                    className={`flex size-6 items-center justify-center rounded-full text-[11px] font-bold ${
                      step === 1
                        ? "bg-[#183D32] text-[#F5F6ED]"
                        : "bg-[#D9A34B] text-[#183D32]"
                    }`}
                  >
                    {step === 1 ? "1" : <CheckCircle2 size={13} />}
                  </span>
                  <span
                    className={`text-[11px] font-semibold ${
                      step === 1 ? "text-[#183D32]" : "text-[#718071]"
                    }`}
                  >
                    Journey
                  </span>
                </div>

                <div className="h-px flex-1 bg-[#D5DED2]" />

                <div className="flex items-center gap-2">
                  <span
                    className={`flex size-6 items-center justify-center rounded-full text-[11px] font-bold ${
                      step === 2
                        ? "bg-[#183D32] text-[#F5F6ED]"
                        : "border border-[#D5DED2] bg-white text-[#8B9788]"
                    }`}
                  >
                    2
                  </span>
                  <span
                    className={`text-[11px] font-semibold ${
                      step === 2 ? "text-[#183D32]" : "text-[#8B9788]"
                    }`}
                  >
                    Details
                  </span>
                </div>
              </div>

              {/* Content region — absorbs leftover space */}
              <div className="flex min-h-0 flex-1 flex-col gap-2">
                {/* Step 1 */}
                {step === 1 && (
                  <div className="flex flex-col gap-4">
                    <div className="flex min-h-0 flex-1 flex-col justify-between gap-5 py-4">
                      <h3 className="text-base font-semibold text-[#183D32]">
                        Where are you heading?
                      </h3>
                      <p className="shrink-0 text-[9px] font-bold tracking-[0.18em] text-[#B27A2C]">
                        STEP 01 / JOURNEY
                      </p>
                    </div>

                    {/* Service type */}
                    <div>
                      <label className={labelClass}>SERVICE TYPE</label>

                      <div className="grid grid-cols-2 gap-3 pb-4 pt-2">
                        <button
                          type="button"
                          onClick={() => handleServiceChange("ride")}
                          aria-pressed={form.serviceType === "ride"}
                          className={`flex items-center gap-2.5 border p-3 text-left transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C58A36] ${
                            form.serviceType === "ride"
                              ? "border-[#315D49] bg-[#183D32] text-[#F5F6ED]"
                              : "border-[#D5DED2] bg-white text-[#315D49] hover:border-[#315D49] hover:bg-[#F0F3EC]"
                          }`}
                        >
                          <CarFront size={20} />
                          <div className="min-w-0">
                            <p className="text-[13px] font-semibold leading-tight">
                              Ride
                            </p>
                            <p
                              className={`mt-0.5 text-[10px] leading-tight ${
                                form.serviceType === "ride"
                                  ? "text-[#B8C9BA]"
                                  : "text-[#8B9788]"
                              }`}
                            >
                              Passengers
                            </p>
                          </div>
                          {form.serviceType === "ride" && (
                            <CheckCircle2
                              size={15}
                              className="ml-auto shrink-0 text-[#D9A34B]"
                            />
                          )}
                        </button>

                        <button
                          type="button"
                          onClick={() => handleServiceChange("delivery")}
                          aria-pressed={form.serviceType === "delivery"}
                          className={`flex items-center gap-2.5 border p-3 text-left transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C58A36] ${
                            form.serviceType === "delivery"
                              ? "border-[#315D49] bg-[#183D32] text-[#F5F6ED]"
                              : "border-[#D5DED2] bg-white text-[#315D49] hover:border-[#315D49] hover:bg-[#F0F3EC]"
                          }`}
                        >
                          <Package size={20} />
                          <div className="min-w-0">
                            <p className="text-[13px] font-semibold leading-tight">
                              Delivery
                            </p>
                            <p
                              className={`mt-0.5 text-[10px] leading-tight ${
                                form.serviceType === "delivery"
                                  ? "text-[#B8C9BA]"
                                  : "text-[#8B9788]"
                              }`}
                            >
                              Packages
                            </p>
                          </div>
                          {form.serviceType === "delivery" && (
                            <CheckCircle2
                              size={15}
                              className="ml-auto shrink-0 text-[#D9A34B]"
                            />
                          )}
                        </button>
                      </div>
                    </div>

                    {/* Locations — two columns */}
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div className="min-w-0">
                        <label className={labelClass}>
                          <span className="inline-flex items-center gap-1.5">
                            <MapPin size={12} className="text-[#B27A2C]" />
                            ORIGIN
                          </span>
                        </label>

                        <LocationAutocomplete
                          id="provider-route-origin"
                          value={form.origin}
                          placeholder="Search origin..."
                          onChange={(value) => {
                            updateField("origin", value);
                            setOriginCoordinates(null);
                          }}
                          onSelect={(location) => {
                            updateField("origin", location.label);
                            setOriginCoordinates(location.coordinates);
                          }}
                          className="w-full"
                          inputClassName={inputClass}
                        />
                      </div>

                      <div className="min-w-0">
                        <label className={labelClass}>
                          <span className="inline-flex items-center gap-1.5">
                            <MapPin size={12} className="text-[#B27A2C]" />
                            DESTINATION
                          </span>
                        </label>

                        <LocationAutocomplete
                          id="provider-route-destination"
                          value={form.destination}
                          placeholder="Search destination..."
                          onChange={(value) => {
                            updateField("destination", value);
                            setDestinationCoordinates(null);
                          }}
                          onSelect={(location) => {
                            updateField("destination", location.label);
                            setDestinationCoordinates(location.coordinates);
                          }}
                          className="w-full"
                          inputClassName={inputClass}
                        />
                      </div>
                    </div>

                    {/* Schedule — two columns */}
                    <div>
                      <label className={labelClass}>DEPARTURE SCHEDULE</label>

                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 mb-6">
                        <div className="relative">
                          <CalendarDays
                            size={15}
                            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#B27A2C]"
                          />
                          <input
                            required
                            type="date"
                            min={getLocalDate()}
                            value={form.departureDate}
                            onChange={(event) =>
                              updateField("departureDate", event.target.value)
                            }
                            className={`${inputClass} pl-9`}
                          />
                        </div>

                        <div className="relative">
                          <Clock3
                            size={15}
                            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#B27A2C]"
                          />
                          <input
                            required
                            type="time"
                            value={form.departureTime}
                            onChange={(event) =>
                              updateField("departureTime", event.target.value)
                            }
                            className={`${inputClass} pl-9`}
                          />
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 border border-[#D5DED2] bg-[#E9EEE4] px-3 py-2">
                      <ShieldCheck
                        size={14}
                        className="shrink-0 text-[#315D49]"
                      />
                      <p className="text-[10px] text-[#657566]">
                        Your route details will be visible to customers
                        searching for journeys.
                      </p>
                    </div>
                  </div>
                )}

                {/* Step 2 */}
                {step === 2 && (
                  <div className="flex min-h-0 flex-1 flex-col justify-between gap-5 py-2">
                    <div className="flex items-baseline justify-between gap-3">
                      <h3 className="text-base font-semibold text-[#183D32]">
                        Set your availability
                      </h3>
                      <p className="shrink-0 text-[9px] font-bold tracking-[0.18em] text-[#B27A2C]">
                        STEP 02 / DETAILS
                      </p>
                    </div>

                    {/* Capacity */}
                    <div>
                      <label className={labelClass}>
                        {form.serviceType === "ride"
                          ? "PASSENGER CAPACITY"
                          : "DELIVERY CAPACITY"}
                      </label>

                      {form.serviceType === "ride" ? (
                        <div className="relative">
                          <Users
                            size={16}
                            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#B27A2C]"
                          />
                          <input
                            required
                            type="number"
                            min="1"
                            max="100"
                            step="1"
                            value={form.availableSeats}
                            onChange={(event) =>
                              updateField("availableSeats", event.target.value)
                            }
                            placeholder="Available seats"
                            className={`${inputClass} pl-9`}
                          />
                        </div>
                      ) : (
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                          <div>
                            <label className={labelClass}>
                              MAX WEIGHT (KG)
                            </label>
                            <div className="relative">
                              <Weight
                                size={15}
                                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#B27A2C]"
                              />
                              <input
                                required
                                type="number"
                                min="0.1"
                                step="0.1"
                                value={form.maxWeightKg}
                                onChange={(event) =>
                                  updateField("maxWeightKg", event.target.value)
                                }
                                placeholder="20"
                                className={`${inputClass} pl-9`}
                              />
                            </div>
                          </div>

                          <div>
                            <label className={labelClass}>CAPACITY</label>
                            <div className="relative">
                              <Package
                                size={15}
                                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#B27A2C]"
                              />
                              <input
                                required
                                type="number"
                                min="0.1"
                                step="0.1"
                                value={form.availableCapacity}
                                onChange={(event) =>
                                  updateField(
                                    "availableCapacity",
                                    event.target.value,
                                  )
                                }
                                placeholder="5"
                                className={`${inputClass} pl-9`}
                              />
                            </div>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Price */}
                    <div>
                      <label className={labelClass}>PRICE (TND)</label>
                      <div className="relative">
                        <Banknote
                          size={16}
                          className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#B27A2C]"
                        />
                        <input
                          required
                          type="number"
                          min="0"
                          step="0.01"
                          value={form.price}
                          onChange={(event) =>
                            updateField("price", event.target.value)
                          }
                          placeholder="e.g. 15"
                          className={`${inputClass} pl-9`}
                        />
                      </div>
                      <p className="mt-1 text-[10px] text-[#899386]">
                        Enter the price in Tunisian dinars.
                      </p>
                    </div>

                    {/* Notes */}
                    <div>
                      <label className={labelClass}>
                        ADDITIONAL NOTES
                        <span className="ml-1 font-normal tracking-normal text-[#9AA394]">
                          (OPTIONAL)
                        </span>
                      </label>

                      <textarea
                        value={form.notes}
                        onChange={(event) =>
                          updateField("notes", event.target.value)
                        }
                        placeholder="Add useful information about this journey..."
                        maxLength={500}
                        rows={3}
                        className={`${inputClass} resize-none`}
                      />

                      <p className="mt-1 text-right text-[10px] text-[#899386]">
                        {form.notes.length}/500
                      </p>
                    </div>

                    <div className="flex items-center gap-2 border border-[#D5DED2] bg-[#E9EEE4] px-3 py-2">
                      <ShieldCheck
                        size={14}
                        className="shrink-0 text-[#315D49]"
                      />
                      <p className="text-[10px] text-[#657566]">
                        Review your journey summary before publishing.
                      </p>
                    </div>
                  </div>
                )}

                {/* Error */}
                {error && (
                  <div
                    role="alert"
                    className="flex shrink-0 items-start gap-2 border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800"
                  >
                    <AlertCircle size={14} className="mt-0.5 shrink-0" />
                    <p>{error}</p>
                  </div>
                )}
              </div>

              {/* Footer — reserved space, permanently visible, never overlapping */}
              <div className="mt-4 flex shrink-0 items-center justify-between gap-3 border-t border-[#D5DED2] pt-4">
                {step === 1 ? (
                  <button
                    type="button"
                    onClick={onClose}
                    disabled={loading}
                    className={secondaryButtonClass}
                  >
                    Cancel
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleBack}
                    disabled={loading}
                    className={secondaryButtonClass}
                  >
                    <ArrowLeft size={15} />
                    Back
                  </button>
                )}

                {step === 1 ? (
                  <button
                    type="button"
                    onClick={handleContinue}
                    className={primaryButtonClass}
                  >
                    Continue
                    <ArrowRight size={15} className="text-[#D9A34B]" />
                  </button>
                ) : (
                  <button
                    type="submit"
                    disabled={loading}
                    className={primaryButtonClass}
                  >
                    {loading ? (
                      <>
                        <Loader2 size={15} className="animate-spin" />
                        {listing ? "Saving changes..." : "Publishing..."}
                      </>
                    ) : (
                      <>
                        <CheckCircle2 size={15} className="text-[#D9A34B]" />
                        {listing ? "Save changes" : "Publish route"}
                      </>
                    )}
                  </button>
                )}
              </div>
            </section>

            {/*
             * Right column: map absorbs all remaining height
             * (flex-1 + min-h-0, no fixed min-height), summary is compact
             * and shrink-0 so it can never overflow the modal.
             */}
            <aside className="relative hidden min-h-0 flex-col border-l border-[#D5DED2] bg-[#E9EEE4] p-4 lg:flex xl:p-5">
              <div className="mb-3 flex shrink-0 items-baseline justify-between gap-3">
                <h3 className="text-sm font-semibold text-[#183D32]">
                  Your journey on the map
                </h3>
                <p className="shrink-0 text-[9px] font-bold tracking-[0.2em] text-[#B27A2C]">
                  ROUTE PREVIEW
                </p>
              </div>

              <div className="relative min-h-0 flex-1 overflow-hidden border border-[#D5DED2] bg-[#DCE5D8]">
                <RouteMap
                  onMapLoad={handleMapLoad}
                  className="h-full min-h-0 w-full overflow-hidden"
                />

                {map && previewRoute && (
                  <>
                    <SelectedRoute map={map} route={previewRoute} />
                    <MapMarkers
                      map={map}
                      routes={previewRoutes}
                      selectedRouteId={previewRoute.id}
                    />
                  </>
                )}

                {directionsLoading && (
                  <div className="absolute left-3 top-3 z-10 flex items-center gap-2 border border-[#D5DED2] bg-[#F8F9F3]/95 px-3 py-1.5 text-[10px] font-semibold text-[#315D49]">
                    <Loader2 size={13} className="animate-spin" />
                    Calculating route...
                  </div>
                )}

                {directionsError && (
                  <div className="absolute inset-x-3 top-3 z-10 border border-amber-200 bg-[#FFF9EC] px-3 py-1.5 text-[10px] text-[#805A20]">
                    {directionsError}
                  </div>
                )}
              </div>

              {/* Route summary — compact, reserved at the bottom */}
              <div className="mt-3 shrink-0 border-t border-[#C9D5C6] pt-3">
                <div className="grid grid-cols-[1fr_auto] gap-x-3 gap-y-2">
                  <div className="min-w-0">
                    <p className="text-[9px] font-bold tracking-[0.15em] text-[#899386]">
                      FROM
                    </p>
                    <p className="truncate text-xs font-semibold text-[#183D32]">
                      {form.origin || "Starting location"}
                    </p>
                  </div>
                  <div className="flex items-center text-[#315D49]">
                    <MapPin size={14} />
                  </div>

                  <div className="min-w-0">
                    <p className="text-[9px] font-bold tracking-[0.15em] text-[#899386]">
                      TO
                    </p>
                    <p className="truncate text-xs font-semibold text-[#183D32]">
                      {form.destination || "Destination"}
                    </p>
                  </div>
                  <div className="flex items-center text-[#C58A36]">
                    <MapPin size={14} />
                  </div>
                </div>

                {(distance !== null || duration !== null) && (
                  <div className="mt-2 grid grid-cols-2 gap-x-3 gap-y-2 border-t border-[#C9D5C6] pt-2">
                    <div>
                      <p className="text-[9px] font-bold tracking-[0.14em] text-[#899386]">
                        DISTANCE
                      </p>
                      <p className="text-[11px] font-semibold text-[#315D49]">
                        {distance !== null ? `${distance.toFixed(1)} km` : "—"}
                      </p>
                    </div>
                    <div>
                      <p className="text-[9px] font-bold tracking-[0.14em] text-[#899386]">
                        EST. DURATION
                      </p>
                      <p className="text-[11px] font-semibold text-[#315D49]">
                        {duration !== null ? formatDuration(duration) : "—"}
                      </p>
                    </div>
                  </div>
                )}

                <div className="mt-2 grid grid-cols-2 gap-x-3 gap-y-2 border-t border-[#C9D5C6] pt-2">
                  <div>
                    <p className="text-[9px] font-bold tracking-[0.14em] text-[#899386]">
                      DEPARTURE
                    </p>
                    <p className="text-[11px] font-semibold text-[#315D49]">
                      {departureLabel}
                    </p>
                  </div>
                  <div>
                    <p className="text-[9px] font-bold tracking-[0.14em] text-[#899386]">
                      SERVICE
                    </p>
                    <p className="flex items-center gap-1.5 text-[11px] font-semibold text-[#315D49]">
                      {form.serviceType === "ride" ? (
                        <CarFront size={13} />
                      ) : (
                        <Package size={13} />
                      )}
                      {form.serviceType === "ride" ? "Ride" : "Delivery"}
                    </p>
                  </div>
                  <div>
                    <p className="text-[9px] font-bold tracking-[0.14em] text-[#899386]">
                      CAPACITY
                    </p>
                    <p className="text-[11px] font-semibold text-[#315D49]">
                      {capacityLabel}
                    </p>
                  </div>
                  <div>
                    <p className="text-[9px] font-bold tracking-[0.14em] text-[#899386]">
                      PRICE
                    </p>
                    <p className="text-[11px] font-semibold text-[#315D49]">
                      {form.price
                        ? `${Number(form.price).toLocaleString("en-US")} TND`
                        : "— TND"}
                    </p>
                  </div>
                </div>
              </div>
            </aside>
          </div>
        </form>
      </div>
    </div>
  );
}
