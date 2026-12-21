"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";

import LocationAutocomplete from "@/components/customer/LocationAutocomplete";

type ServiceType = "ride" | "delivery";

const services: { value: ServiceType; label: string }[] = [
  { value: "ride", label: "Rides" },
  { value: "delivery", label: "Delivery" },
];

export default function SearchForm() {
  const router = useRouter();

  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [date, setDate] = useState("");
  const [type, setType] = useState<ServiceType>("ride");

  function swap() {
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
    <div className="relative z-20 w-full">
      <form
        onSubmit={handleSubmit}
        className="w-full border border-white/70 bg-surface px-4 pb-5 shadow-md ring-1 ring-black/4 transition-all duration-300 focus-within:-translate-y-0.5 sm:px-6 sm:pb-6 lg:shadow-[0_1px_2px_rgba(16,40,30,0.06),0_8px_16px_rgba(16,40,30,0.06),0_24px_48px_-8px_rgba(16,40,30,0.16)] lg:focus-within:shadow-[0_2px_4px_rgba(16,40,30,0.06),0_12px_24px_rgba(16,40,30,0.08),0_32px_64px_-8px_rgba(16,40,30,0.2)]"
      >
        {/* Service tabs */}
        <div
          className="-mx-4 flex items-stretch border-b border-border px-4 sm:-mx-6 sm:px-6"
          role="group"
          aria-label="Choose a service"
        >
          {services.map((service) => {
            const active = type === service.value;

            return (
              <button
                key={service.value}
                type="button"
                aria-pressed={active}
                onClick={() => setType(service.value)}
                className={`relative min-w-28 px-5 py-3.5 text-sm font-semibold transition-colors duration-200 ${
                  active ? "text-primary" : "text-muted hover:text-foreground"
                }`}
              >
                {service.label}

                {active && (
                  <span className="absolute inset-x-0 bottom-0 h-0.5 bg-primary" />
                )}
              </button>
            );
          })}
        </div>

        {/* Search fields */}
        <div className="grid gap-5 pt-5 lg:grid-cols-[1fr_auto_1fr_0.9fr_auto] lg:items-end">
          <label className="block min-w-0">
            <span className="mb-2 block text-[10px] font-bold uppercase tracking-[0.14em] text-muted">
              From
            </span>

            <div className="flex items-center gap-2 border-b border-border transition-colors focus-within:border-primary">
              <LocationAutocomplete
                id="search-from"
                value={from}
                onChange={setFrom}
                onSelect={(location) => {
                  setFrom(location.label);
                }}
                placeholder="Starting point"
                className="flex min-w-0 flex-1 items-center gap-2"
                inputClassName="w-full min-w-0 bg-transparent py-2.5 text-sm text-foreground outline-none placeholder:text-muted"
                icon={
                  <span className="text-primary" aria-hidden="true">
                    <svg
                      viewBox="0 0 24 24"
                      className="h-4 w-4"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                    >
                      <circle cx="12" cy="12" r="7" />
                      <circle cx="12" cy="12" r="2" />
                    </svg>
                  </span>
                }
              />
            </div>
          </label>

          <button
            type="button"
            onClick={swap}
            aria-label="Swap origin and destination"
            className="mx-auto flex h-9 w-9 items-center justify-center rounded-full border border-border bg-surface text-muted transition-all hover:border-primary hover:text-primary active:scale-90 lg:mb-1"
          >
            <svg
              viewBox="0 0 24 24"
              className="h-4 w-4"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M7 7h13l-3-3" />
              <path d="m20 7-3 3" />
              <path d="M17 17H4l3 3" />
              <path d="m4 17 3-3" />
            </svg>
          </button>

          <label className="block min-w-0">
            <span className="mb-2 block text-[10px] font-bold uppercase tracking-[0.14em] text-muted">
              To
            </span>

            <div className="flex items-center gap-2 border-b border-border transition-colors focus-within:border-primary">
              <LocationAutocomplete
                id="search-to"
                value={to}
                onChange={setTo}
                onSelect={(location) => {
                  setTo(location.label);
                }}
                placeholder="Destination"
                className="flex min-w-0 flex-1 items-center gap-2"
                inputClassName="w-full min-w-0 bg-transparent py-2.5 text-sm text-foreground outline-none placeholder:text-muted"
                icon={
                  <span className="text-primary" aria-hidden="true">
                    <svg
                      viewBox="0 0 24 24"
                      className="h-4 w-4"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                    >
                      <path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z" />
                      <circle cx="12" cy="10" r="2.5" />
                    </svg>
                  </span>
                }
              />
            </div>
          </label>

          {/* Supported departure-date filter */}
          <label className="block min-w-0">
            <span className="mb-2 block text-[10px] font-bold uppercase tracking-[0.14em] text-muted">
              Departure date
            </span>
            <input
              type="date"
              value={date}
              onChange={(event) => setDate(event.target.value)}
              className="w-full border-b border-border bg-transparent py-2.5 text-sm text-foreground outline-none focus:border-primary"
            />
          </label>

          <button
            type="submit"
            className="flex min-h-11 items-center justify-center gap-3 bg-primary px-7 py-3 text-sm font-semibold text-white transition-all duration-150 hover:bg-primary-hover active:scale-[0.97]"
          >
            Search routes
            <span aria-hidden="true">→</span>
          </button>
        </div>
      </form>
    </div>
  );
}
