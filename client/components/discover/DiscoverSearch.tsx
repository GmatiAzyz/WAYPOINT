"use client";

import { useState, type FormEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";

import {
  ArrowRight,
  ArrowUpDown,
  CircleDot,
  MapPin,
  CarFront,
  Package,
} from "lucide-react";

import LocationAutocomplete from "@/components/customer/LocationAutocomplete";

type ServiceType = "ride" | "delivery";

const services: { value: ServiceType; label: string }[] = [
  { value: "ride", label: "Rides" },
  { value: "delivery", label: "Delivery" },
];

const inputClass =
  "h-10 w-full bg-transparent pl-9 pr-12 text-sm text-foreground outline-none placeholder:text-muted";

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";

export default function DiscoverSearch() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [from, setFrom] = useState(searchParams.get("from") ?? "");
  const [to, setTo] = useState(searchParams.get("to") ?? "");
  const [date, setDate] = useState(searchParams.get("date") ?? "");
  const [type, setType] = useState<ServiceType>(
    searchParams.get("type") === "delivery" ? "delivery" : "ride",
  );

  function swapLocations() {
    setFrom(to);
    setTo(from);
  }

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const params = new URLSearchParams({ type });

    if (from.trim()) params.set("from", from.trim());
    if (to.trim()) params.set("to", to.trim());
    if (date) params.set("date", date);

    router.push(`/discover?${params.toString()}`);
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="border border-forest-border bg-forest p-3"
      style={{
        boxShadow:
          "0 16px 32px -8px rgba(20, 40, 32, 0.28), 0 4px 10px rgba(20, 40, 32, 0.16), inset 0 1px 0 rgba(255,255,255,0.12)",
      }}
    >
      {/* Heading and service switch */}
      <div className="mb-3 flex items-center justify-between gap-2">
        <h1 className="min-w-0 text-lg font-semibold tracking-tight text-[#F7F5EB]">
          {type === "ride" ? "Where are you going?" : "Where is it going?"}
        </h1>

        <div
          role="group"
          aria-label="Service type"
          className="flex shrink-0 items-center gap-0.5 rounded-control "
        >
          {services.map((service) => {
            const active = type === service.value;
            const ServiceIcon = service.value === "ride" ? CarFront : Package;

            return (
              <button
                key={service.value}
                type="button"
                onClick={() => setType(service.value)}
                aria-pressed={active}
                className={`flex min-h-11 items-center gap-1.5 rounded-control px-3 py-2 text-xs font-semibold transition-all duration-200 ${focusRing} lg:min-h-0 ${
                  active
                    ? "bg-background text-forest shadow-sm"
                    : "text-[#D9E5D5] hover:bg-white/10 hover:text-white"
                }`}
              >
                <ServiceIcon size={14} strokeWidth={2} aria-hidden="true" />
                {service.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Route fields */}
      <div className="relative rounded-md bg-background p-1">
        {/* From */}
        <div className="relative">
          <label htmlFor="discover-from" className="sr-only">
            From
          </label>

          <LocationAutocomplete
            id="discover-from"
            value={from}
            onChange={setFrom}
            onSelect={(location) => {
              setFrom(location.label);
            }}
            placeholder="Starting point"
            inputClassName={inputClass}
            icon={
              <CircleDot
                size={14}
                strokeWidth={2}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-primary"
                aria-hidden="true"
              />
            }
          />

        </div>

        {/* To */}
        <div className="relative border-t border-border">
          <label htmlFor="discover-to" className="sr-only">
            To
          </label>

          <LocationAutocomplete
            id="discover-to"
            value={to}
            onChange={setTo}
            onSelect={(location) => {
              setTo(location.label);
            }}
            placeholder="Destination"
            inputClassName={inputClass}
            icon={
              <MapPin
                size={16}
                strokeWidth={2}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-accent"
                aria-hidden="true"
              />
            }
          />

          <button
            type="button"
            onClick={swapLocations}
            aria-label="Swap origin and destination"
            title="Swap locations"
            className={`absolute right-2 top-1/2 flex size-11 -translate-y-1/2 items-center justify-center rounded-full border border-border bg-surface text-primary shadow-sm transition-colors hover:bg-accent-soft ${focusRing} lg:size-7`}
          >
            <ArrowUpDown size={16} strokeWidth={1.8} />
          </button>
        </div>
      </div>

      {/* Supported date filter and search */}
      <div className="mt-3 flex items-center gap-2">
        <div className="min-w-0 flex-1">
          <label htmlFor="discover-date" className="sr-only">
            Departure date
          </label>
          <input
            id="discover-date"
            type="date"
            value={date}
            onChange={(event) => setDate(event.target.value)}
            className="h-11 w-full rounded-control border border-white/20 bg-white/5 px-2 text-xs text-[#D9E5D5] outline-none focus:border-accent lg:h-9"
          />
        </div>

        <button
          type="submit"
          className={`flex h-11 shrink-0 items-center justify-center gap-1.5 rounded-control bg-accent px-3 text-xs font-bold text-forest transition-colors hover:bg-accent-soft active:scale-[0.99] ${focusRing} lg:h-9`}
        >
          {type === "ride" ? "Find rides" : "Find delivery"}
          <ArrowRight size={14} strokeWidth={2} aria-hidden="true" />
        </button>
      </div>
    </form>
  );
}


