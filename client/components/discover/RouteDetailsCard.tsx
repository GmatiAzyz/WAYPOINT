"use client";

import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  CarFront,
  Clock3,
  Package,
  ShieldCheck,
  Star,
} from "lucide-react";
import type { Route } from "@/types/route";

type RouteDetailsCardProps = {
  route: Route;
  onBack: () => void;
  onOpenProvider: () => void;
};

export default function RouteDetailsCard({
  route,
  onBack,
  onOpenProvider,
}: RouteDetailsCardProps) {
  const isRide = route.type === "ride";

  const price = new Intl.NumberFormat("en-TN", {
    maximumFractionDigits: 2,
  }).format(route.price);

  return (
    <section className="flex h-full min-h-0 flex-col overflow-hidden rounded-[2px] border border-border bg-surface text-foreground shadow-[0_2px_8px_rgba(25,52,44,0.04)]">
      {/* Header */}
      <header className="flex h-12 shrink-0 items-center justify-between border-b border-border bg-surface-soft/40 px-5">
        <button
          type="button"
          onClick={onBack}
          className="group flex h-full min-h-11 items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-muted transition-colors hover:text-primary"
        >
          <ArrowLeft
            size={14}
            className="transition-transform group-hover:-translate-x-1"
          />
          Routes
        </button>

        <span className="flex items-center gap-2 rounded-[2px] border border-border bg-surface px-2.5 py-1 text-[9px] font-bold uppercase tracking-widest text-muted">
          {isRide ? (
            <CarFront size={12} className="text-primary" />
          ) : (
            <Package size={12} className="text-primary" />
          )}
          {isRide ? "Ride" : "Delivery"}
        </span>
      </header>

      <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-3 sm:p-5">
        {/* Route and price */}
        <div className="flex min-h-0 flex-1 flex-col gap-3 sm:flex-row sm:gap-4">
          {/* Route Boarding Pass Style */}
          <div className="flex min-w-0 flex-1 flex-col justify-center rounded-[2px] border border-border bg-surface p-3 sm:p-4">
            <div className="flex items-center gap-4">
              <div className="min-w-0">
                <span className="mb-1.5 block text-[9px] font-bold uppercase tracking-widest text-muted">
                  From
                </span>
                <p className="truncate text-xl font-bold tracking-tight text-foreground sm:text-2xl">
                  {route.from}
                </p>
              </div>

              {/* Connecting Line & Arrow */}
              <div className="flex flex-1 items-center">
                <div className="h-px flex-1 bg-border" />
                <div className="mx-3 flex h-8 w-8 shrink-0 items-center justify-center rounded-[2px] bg-primary/10 text-primary">
                  <ArrowRight size={16} strokeWidth={2} />
                </div>
                <div className="h-px flex-1 bg-border" />
              </div>

              <div className="min-w-0 text-right">
                <span className="mb-1.5 block text-[9px] font-bold uppercase tracking-widest text-muted">
                  To
                </span>
                <p className="truncate text-xl font-bold tracking-tight text-foreground sm:text-2xl">
                  {route.to}
                </p>
              </div>
            </div>
          </div>

          {/* Price Block (Forest Green + Amber Accent) */}
          <div className="flex w-full shrink-0 flex-row items-center justify-between rounded-[2px] bg-forest p-3 text-on-forest sm:w-36 sm:flex-col sm:items-stretch sm:justify-between sm:p-4">
            <span className="text-[9px] font-bold uppercase tracking-widest text-on-forest-muted">
              Total
            </span>

            <div className="min-w-0">
              <p className="truncate text-2xl font-bold tracking-tight sm:text-3xl">
                {price}
              </p>
              <span className="text-[10px] font-medium uppercase tracking-wider text-on-forest-muted">
                TND
              </span>
            </div>

            {/* Amber Accent Line */}
            <span className="h-0.5 w-8 bg-accent" />
          </div>
        </div>

        {/* Journey facts (Technical Spec Strip) */}
        <div className="grid h-17 shrink-0 grid-cols-4 divide-x divide-border rounded-[2px] border border-border bg-surface">
          <Fact
            icon={<CalendarDays size={13} />}
            label="Date"
            value={route.date}
          />
          <Fact icon={<Clock3 size={13} />} label="Time" value={route.time} />
          <Fact
            icon={<Clock3 size={13} />}
            label="Duration"
            value={route.duration}
          />
          <Fact label="Available" value={route.availability} highlight />
        </div>

        {/* Provider Module */}
        <button
          type="button"
          onClick={onOpenProvider}
          className="group flex h-18 shrink-0 items-center gap-4 rounded-[2px] border border-border bg-surface p-3 text-left transition-all hover:border-primary/40 hover:bg-primary-soft/20 sm:px-4"
        >
          {route.provider.photo ? (
            <img
              src={route.provider.photo}
              alt={route.provider.name}
              className="h-11 w-11 shrink-0 rounded-[2px] object-cover ring-1 ring-border"
            />
          ) : (
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[2px] bg-forest text-sm font-bold text-on-forest">
              {route.provider.initials}
            </div>
          )}

          <div className="min-w-0 flex-1">
            <div className="flex min-w-0 items-center gap-1.5">
              <span className="truncate text-sm font-bold text-foreground">
                {route.provider.name}
              </span>
              {route.provider.verified && (
                <ShieldCheck size={14} className="shrink-0 text-primary" />
              )}
            </div>

            <div className="mt-1 flex items-center gap-2 text-[11px] text-muted">
              <span className="flex items-center gap-1">
                {/* Amber Star */}
                <Star size={11} className="fill-accent text-accent" />
                <strong className="text-foreground">
                  {route.provider.rating}
                </strong>
              </span>
              <span className="text-border">·</span>
              <span>{route.provider.trips} trips</span>
            </div>
          </div>

          {/* Action Link */}
          <span className="flex shrink-0 items-center gap-1.5 border-l border-border pl-3 text-[10px] font-bold uppercase tracking-widest text-muted transition-colors group-hover:text-accent sm:pl-4">
            Profile
            <ArrowUpRight
              size={14}
              className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
            />
          </span>
        </button>
      </div>
    </section>
  );
}

function Fact({
  icon,
  label,
  value,
  highlight = false,
}: {
  icon?: React.ReactNode;
  label: string;
  value: string;
  highlight?: boolean;
}) {
  return (
    <div
      className={`flex min-w-0 flex-col justify-center gap-1 px-3 ${
        highlight ? "bg-accent/5" : ""
      }`}
    >
      <span className="flex items-center gap-1.5 text-[9px] font-bold uppercase tracking-widest text-muted">
        {icon}
        <span className="truncate">{label}</span>
      </span>
      <span
        className={`truncate text-sm font-bold ${highlight ? "text-accent" : "text-foreground"}`}
      >
        {value}
      </span>
    </div>
  );
}
