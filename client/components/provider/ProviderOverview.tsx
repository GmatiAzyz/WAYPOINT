"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  BarChart3,
  CalendarDays,
  Clock3,
  Package,
  Route,
  TrendingUp,
} from "lucide-react";

import { getMyRoutes, type ApiListing } from "@/services/routes";

const formatDate = (date: string) => {
  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) return "Date unavailable";

  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(parsed);
};

const formatShortDate = (date: Date) =>
  new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
  }).format(date);

export default function ProviderOverview() {
  const [routes, setRoutes] = useState<ApiListing[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let mounted = true;

    const loadRoutes = async () => {
      try {
        const data = await getMyRoutes();

        if (mounted) {
          setRoutes(data);
          setError("");
        }
      } catch {
        if (mounted) {
          setError("Unable to load your routes. Please try again.");
        }
      } finally {
        if (mounted) setIsLoading(false);
      }
    };

    loadRoutes();

    return () => {
      mounted = false;
    };
  }, []);

  const now = new Date();

  const activeRoutes = routes.filter((route) => route.status === "active");

  const upcomingRoutes = activeRoutes.filter(
    (route) => new Date(route.departureDate) >= now,
  );

  // Build the chart from actual active route departure dates.
  // Each bar represents one week, starting with the current week.
  
const weeklySchedule = useMemo(() => {
  const firstWeek = new Date();
  firstWeek.setHours(0, 0, 0, 0);

  const day = firstWeek.getDay();
  const daysFromMonday = (day + 6) % 7;
  firstWeek.setDate(firstWeek.getDate() - daysFromMonday);

  return Array.from({ length: 6 }, (_, index) => {
    const start = new Date(firstWeek);
    start.setDate(firstWeek.getDate() + index * 7);

    const end = new Date(start);
    end.setDate(start.getDate() + 7);

    const count = upcomingRoutes.filter((route) => {
      const departure = new Date(route.departureDate);
      return departure >= start && departure < end;
    }).length;

    return {
      start,
      end,
      count,
      label: formatShortDate(start),
    };
  });
}, [upcomingRoutes]);


  const maxWeeklyCount = Math.max(
    ...weeklySchedule.map((week) => week.count),
    1,
  );

  const metrics = [
    {
      label: "Active routes",
      value: activeRoutes.length,
      detail: "Currently published",
      icon: Route,
    },
    {
      label: "Upcoming journeys",
      value: upcomingRoutes.length,
      detail: "Scheduled departures",
      icon: CalendarDays,
    },
    {
      label: "Total routes",
      value: routes.length,
      detail: "All published journeys",
      icon: TrendingUp,
    },
  ];

  return (
    <section className="flex h-[calc(100dvh-40px)] min-h-0 w-full flex-col overflow-hidden border border-[#315D49] bg-[#F1F1E6] shadow-[0_12px_40px_rgba(24,61,50,0.10)] max-md:h-[calc(100dvh-4rem-env(safe-area-inset-bottom))] max-md:border-x-0 max-md:border-t-0">
      {/* Header */}
      <header className="flex shrink-0 flex-col justify-between gap-4 bg-[#183D32] px-4 py-4 sm:flex-row sm:items-center sm:px-6 sm:py-5 md:px-8">
        <div>
          <p className="mb-1 text-[10px] font-semibold tracking-[0.24em] text-[#C58A36]">
            PROVIDER WORKSPACE
          </p>

          <h1 className="text-2xl font-semibold tracking-tight text-[#F1F1E6] md:text-3xl">
            Overview
          </h1>

          <p className="mt-1 text-xs text-[#C5D0C4] md:text-sm">
            Your business performance and upcoming journeys.
          </p>
        </div>
      </header>

      <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-3 sm:gap-5 sm:p-5 md:p-7 xl:overflow-hidden">
        {/* Performance metrics */}
        <section className="shrink-0">
          <div className="mb-3">
            <p className="text-[10px] font-semibold tracking-[0.2em] text-[#8A927F]">
              PERFORMANCE
            </p>
            <h2 className="mt-1 text-base font-semibold text-[#183D32]">
              Your business at a glance
            </h2>
          </div>

          <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
            {metrics.map((metric) => {
              const Icon = metric.icon;

              return (
                <article
                  key={metric.label}
                  className="border border-[#D9DDCF] bg-white/60 p-3 sm:p-4 md:p-5"
                >
                  <div className="mb-3 flex items-center justify-between gap-2">
                    <span className="text-[11px] font-medium text-[#737D70] sm:text-xs">
                      {metric.label}
                    </span>

                    <Icon size={17} className="shrink-0 text-[#C58A36]" />
                  </div>

                  <p className="text-2xl font-semibold tracking-tight text-[#183D32] md:text-3xl">
                    {isLoading ? "—" : metric.value}
                  </p>

                  <p className="mt-1 text-[10px] text-[#8A927F] md:text-xs">
                    {metric.detail}
                  </p>
                </article>
              );
            })}
          </div>
        </section>

        {/* Main workspace */}
        <div className="grid grid-cols-1 gap-4 xl:min-h-0 xl:flex-1 xl:grid-cols-[1.5fr_0.9fr] xl:overflow-hidden">
          {/* Routes */}
          <section className="flex min-h-80 flex-col border border-[#D9DDCF] bg-white/50 xl:min-h-0">
            <div className="flex shrink-0 items-center justify-between gap-3 border-b border-[#D9DDCF] px-4 py-4 sm:px-5">
              <div>
                <p className="text-[10px] font-semibold tracking-[0.2em] text-[#8A927F]">
                  ROUTE MANAGEMENT
                </p>

                <h2 className="mt-1 text-base font-semibold text-[#183D32]">
                  Your routes
                </h2>
              </div>

              <Link
                href="/provider/routes"
                className="flex shrink-0 items-center gap-1 text-xs font-semibold text-[#315D49] transition-colors hover:text-[#C58A36]"
              >
                View all <ArrowUpRight size={14} />
              </Link>
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto p-3 sm:p-4">
              {isLoading ? (
                <div className="flex h-full items-center justify-center text-sm text-[#7C8578]">
                  Loading your routes...
                </div>
              ) : error ? (
                <div className="flex h-full items-center justify-center px-4 text-center text-sm text-red-700">
                  {error}
                </div>
              ) : routes.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center px-5 py-8 text-center">
                  <div className="mb-4 flex size-12 items-center justify-center border border-[#D9DDCF] bg-[#F1F1E6]">
                    <Route size={21} className="text-[#315D49]" />
                  </div>

                  <h3 className="text-lg font-semibold text-[#183D32]">
                    Your routes start here
                  </h3>

                  <p className="mt-2 max-w-xs text-xs leading-relaxed text-[#7C8578]">
                    Publish a route to make it visible to customers looking for
                    rides and delivery services.
                  </p>

                  <Link
                    href="/provider/routes/new"
                    className="mt-5 flex items-center gap-2 bg-[#183D32] px-5 py-3 text-xs font-semibold text-[#F1F1E6] transition-colors hover:bg-[#315D49]"
                  >
                    <Route size={15} />
                    Publish your first route
                  </Link>
                </div>
              ) : (
                <div className="flex flex-col">
                  {routes.slice(0, 5).map((route) => (
                    <article
                      key={route._id}
                      className="border-b border-[#E2E4D9] py-3 first:pt-1 last:border-0"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="wrap-break-word text-sm font-semibold text-[#183D32]">
                            {route.origin}
                            <span className="mx-1.5 text-[#C58A36]">→</span>
                            {route.destination}
                          </p>

                          <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] text-[#7C8578] sm:text-[11px]">
                            <span className="flex items-center gap-1">
                              <CalendarDays size={12} />
                              {formatDate(route.departureDate)}
                            </span>

                            <span className="flex items-center gap-1">
                              <Clock3 size={12} />
                              {route.departureTime}
                            </span>
                          </div>
                        </div>

                        <span className="shrink-0 text-sm font-semibold text-[#183D32]">
                          {route.price}{" "}
                          <span className="text-[10px] font-medium text-[#7C8578]">
                            TND
                          </span>
                        </span>
                      </div>

                      <div className="mt-2 flex items-center gap-2">
                        <span className="text-[9px] font-semibold uppercase tracking-wider text-[#C58A36]">
                          {route.serviceType}
                        </span>

                        <span className="text-[#B6BBAE]">·</span>

                        <span
                          className={`border px-2 py-0.5 text-[9px] font-semibold capitalize ${
                            route.status === "active"
                              ? "border-[#C7D9C8] bg-[#EAF1E8] text-[#315D49]"
                              : "border-[#D9DDCF] text-[#737D70]"
                          }`}
                        >
                          {route.status}
                        </span>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </div>
          </section>

          {/* Dynamic departure chart */}
          <section className="flex min-h-70 flex-col border border-[#D9DDCF] bg-white/50 xl:min-h-0">
            <div className="shrink-0 border-b border-[#D9DDCF] px-4 py-4 sm:px-5">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-[10px] font-semibold tracking-[0.2em] text-[#8A927F]">
                    SCHEDULE
                  </p>

                  <h2 className="mt-1 text-base font-semibold text-[#183D32]">
                    Upcoming departures
                  </h2>
                </div>

                <BarChart3 size={19} className="text-[#C58A36]" />
              </div>

              <p className="mt-2 text-[11px] text-[#8A927F]">
                Active journeys across the next six weeks
              </p>
            </div>

            <div className="flex min-h-0 flex-1 flex-col p-4 sm:p-5">
              {isLoading ? (
                <div className="flex flex-1 items-center justify-center text-sm text-[#7C8578]">
                  Loading schedule...
                </div>
              ) : error ? (
                <div className="flex flex-1 items-center justify-center text-sm text-red-700">
                  Schedule unavailable
                </div>
              ) : upcomingRoutes.length === 0 ? (
                <div className="flex flex-1 flex-col items-center justify-center text-center">
                  <Package size={24} className="mb-3 text-[#A0A493]" />
                  <p className="text-sm font-semibold text-[#183D32]">
                    No upcoming departures
                  </p>
                  <p className="mt-1 max-w-xs text-[11px] leading-relaxed text-[#8A927F]">
                    Your active scheduled journeys will appear here.
                  </p>
                </div>
              ) : (
                <>
                  {/* Compact summary row — integrated, not competing with the chart */}
                  <div className="mb-6 flex items-end justify-between gap-3">
                    <div className="flex items-baseline gap-2">
                      <span className="text-3xl font-semibold tracking-tight text-[#183D32]">
                        {upcomingRoutes.length}
                      </span>
                      <span className="text-xs text-[#7C8578]">
                        departures scheduled
                      </span>
                    </div>

                    <span className="border border-[#D9DDCF] px-2.5 py-1 text-[10px] font-semibold text-[#315D49]">
                      NEXT 6 WEEKS
                    </span>
                  </div>

                  {/* Chart */}
                  <div className="relative flex min-h-45 flex-1 flex-col">
                    {/* Subtle horizontal grid — reduced to 3 soft lines */}
                    <div className="pointer-events-none absolute inset-0 bottom-6 flex flex-col justify-between">
                      <div className="w-full border-t border-dashed border-[#D9DDCF]/70" />
                      <div className="w-full border-t border-dashed border-[#D9DDCF]/50" />
                      <div className="w-full border-t border-dashed border-[#D9DDCF]/30" />
                    </div>

                    {/* Bars */}
                    <div className="relative z-10 flex flex-1 items-end justify-between gap-1.5 sm:gap-2">
                      {weeklySchedule.map((week) => {
                        const height =
                          week.count === 0
                            ? 2
                            : Math.max(14, (week.count / maxWeeklyCount) * 100);

                        const isPeak =
                          week.count > 0 && week.count === maxWeeklyCount;

                        // Show count inside the bar only when there's room
                        const showLabelInside = height > 28;

                        return (
                          <div
                            key={week.label}
                            className="group flex h-full min-w-0 flex-1 flex-col items-center justify-end"
                          >
                            {/* Count label — above for short bars, hidden for tall (shown inside) */}
                            {!showLabelInside && week.count > 0 && (
                              <span className="mb-1.5 text-[10px] font-semibold tabular-nums text-[#183D32]">
                                {week.count}
                              </span>
                            )}

                            {/* Bar */}
                            <div className="flex h-full w-full items-end justify-center">
                              <div
                                className={`relative w-full max-w-9 overflow-hidden rounded-t-sm transition-all duration-500 ${
                                  week.count === 0
                                    ? "bg-[#D9DDCF]/40"
                                    : isPeak
                                      ? "bg-linear-to-t from-[#2E5443] to-[#3F7A5E] hover:from-[#264739] hover:to-[#315D49]"
                                      : "bg-linear-to-t from-[#315D49]/85 to-[#315D49]/60 hover:from-[#315D49] hover:to-[#3F7A5E]"
                                }`}
                                style={{ height: `${height}%` }}
                                title={`${week.count} departures: ${formatShortDate(week.start)} – ${formatShortDate(week.end)}`}
                              >

                                {/* Count inside bar when tall enough */}
                                {showLabelInside && (
                                  <span className="absolute inset-x-0 top-1.5 text-center text-[9px] font-semibold tabular-nums text-white/90">
                                    {week.count}
                                  </span>
                                )}
                              </div>
                            </div>

                            {/* Week label — two-line: label + start date */}
                            <div className="mt-2 flex flex-col items-center">
                              <span className="text-[10px] font-semibold text-[#183D32]">
                                {week.label}
                              </span>
                              <span className="text-[9px] text-[#8A927F]">
                                {formatShortDate(week.start).split(" ")[0]}
                              </span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Chart footer */}
                  <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#D9DDCF] pt-4">
                    <div className="flex items-center gap-4">
                      <span className="flex items-center gap-2 text-[10px] text-[#7C8578]">
                        <span className="size-2 rounded-sm bg-[#315D49]" />
                        Departures
                      </span>

                      <span className="flex items-center gap-2 text-[10px] text-[#7C8578]">
                        <span className="size-2 rounded-sm bg-[#C58A36]" />
                        Peak week
                      </span>
                    </div>

                    <Link
                      href="/provider/routes"
                      className="flex items-center gap-1 text-[10px] font-semibold text-[#315D49] transition-colors hover:text-[#C58A36]"
                    >
                      Manage schedule
                      <ArrowUpRight size={12} />
                    </Link>
                  </div>
                </>
              )}
            </div>
          </section>
        </div>
      </div>
    </section>
  );
}
