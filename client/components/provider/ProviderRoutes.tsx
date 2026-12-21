"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  CalendarDays,
  Check,
  Clock3,
  Pause,
  Plus,
  Pencil,
  Play,
  Route,
  Search,
  SlidersHorizontal,
  Trash2,
  X,
} from "lucide-react";

import CreateRouteModal from "@/components/provider/CreateRouteModal";
import EditRouteModal from "@/components/provider/EditRouteModal";
import {
  getMyRoutes,
  updateListingStatus,
  type ApiListing,
  type ListingStatus,
} from "@/services/routes";
import { api } from "@/lib/axios-config";

const formatDate = (date: string) => {
  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) return "Date unavailable";

  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(parsed);
};

export default function ProviderRoutes() {
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [routes, setRoutes] = useState<ApiListing[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [showFilters, setShowFilters] = useState(false);
  const [serviceFilter, setServiceFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [dateFilter, setDateFilter] = useState("");
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [updatingStatusId, setUpdatingStatusId] = useState<string | null>(null);
  const [routeToDelete, setRouteToDelete] = useState<ApiListing | null>(null);
  const [routeToEdit, setRouteToEdit] = useState<ApiListing | null>(null);

  const loadRoutes = useCallback(async () => {
    try {
      setError("");
      const data = await getMyRoutes();
      setRoutes(data);
    } catch {
      setError("Unable to load your routes. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadRoutes();
  }, [loadRoutes]);

  const filteredRoutes = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return routes.filter((route) => {
      const matchesSearch =
        !query ||
        route.origin.toLowerCase().includes(query) ||
        route.destination.toLowerCase().includes(query) ||
        route.serviceType.toLowerCase().includes(query);

      const matchesService =
        serviceFilter === "all" || route.serviceType === serviceFilter;

      const matchesStatus =
        statusFilter === "all" || route.status === statusFilter;

      const matchesDate =
        !dateFilter ||
        new Date(route.departureDate).toISOString().slice(0, 10) === dateFilter;

      return matchesSearch && matchesService && matchesStatus && matchesDate;
    });
  }, [routes, searchQuery, serviceFilter, statusFilter, dateFilter]);

  const clearFilters = () => {
    setSearchQuery("");
    setServiceFilter("all");
    setStatusFilter("all");
    setDateFilter("");
  };

  const handleDelete = async () => {
    if (!routeToDelete) return;

    try {
      setDeletingId(routeToDelete._id);
      setError("");

      await api.delete(`/listings/${routeToDelete._id}`);

      setRoutes((currentRoutes) =>
        currentRoutes.filter((route) => route._id !== routeToDelete._id),
      );

      setRouteToDelete(null);
    } catch {
      setError("Unable to delete this route. Please try again.");
    } finally {
      setDeletingId(null);
    }
  };

  const handleStatusChange = async (
    route: ApiListing,
    status: ListingStatus,
  ) => {
    try {
      setUpdatingStatusId(route._id);
      setError("");

      const updatedRoute = await updateListingStatus(route._id, status);
      setRoutes((currentRoutes) =>
        currentRoutes.map((currentRoute) =>
          currentRoute._id === updatedRoute._id ? updatedRoute : currentRoute,
        ),
      );
    } catch (requestError) {
      setError(
        (requestError as { response?: { data?: { message?: string } } })
          ?.response?.data?.message || "Unable to update this route status.",
      );
    } finally {
      setUpdatingStatusId(null);
    }
  };

  const hasActiveFilters =
    searchQuery.trim() !== "" ||
    serviceFilter !== "all" ||
    statusFilter !== "all" ||
    dateFilter !== "";

  const statusStyles: Record<string, string> = {
    active: "border-[#B9D1C0] bg-[#EAF2E9] text-[#315D49]",
    paused: "border-[#D9DDCF] bg-[#F1F1E6] text-[#737D70]",
    full: "border-[#E8D5AD] bg-[#F8F0DE] text-[#98702C]",
    expired: "border-[#E5C9C2] bg-[#F9ECE8] text-[#A34435]",
  };

  return (
    <>
      <section className="flex h-[calc(100dvh-40px)] min-h-0 flex-col overflow-hidden border border-[#315D49] bg-[#F1F1E6] shadow-[0_12px_40px_rgba(24,61,50,0.10)] max-md:h-dvh max-md:border-x-0 max-md:border-t-0">
        {/* Page header */}
        <header className="flex shrink-0 flex-col justify-between gap-4 bg-[#183D32] px-5 py-5 sm:flex-row sm:items-center sm:px-6 md:px-8">
          <div className="min-w-0">
            <p className="mb-1 text-[10px] font-semibold tracking-[0.24em] text-[#C58A36]">
              JOURNEY MANAGEMENT
            </p>

            <h1 className="text-2xl font-semibold tracking-tight text-[#F1F1E6] md:text-3xl">
              Your routes
            </h1>

            <p className="mt-1 text-xs text-[#C5D0C4] md:text-sm">
              Manage your published journeys.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setShowCreateModal(true)}
            className="flex w-full shrink-0 items-center justify-center gap-2 bg-[#C58A36] px-4 py-3 text-xs font-semibold text-[#183D32] transition-colors hover:bg-[#D9A34E] sm:w-auto"
          >
            <Plus size={16} />
            Create route
          </button>
        </header>

        {/* Route management workspace */}
        <div className="flex min-h-0 flex-1 flex-col overflow-hidden p-3 sm:p-5 md:p-6">
          <div className="flex min-h-0 flex-1 flex-col border border-[#D9DDCF] bg-white/50">
            {/* Search and filters */}
            <div className="flex shrink-0 flex-col gap-3 border-b border-[#D9DDCF] px-3 py-3 sm:px-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-[10px] font-semibold tracking-[0.2em] text-[#8A927F]">
                    YOUR JOURNEYS
                  </p>
                  <h2 className="mt-1 text-base font-semibold text-[#183D32]">
                    Route management
                  </h2>
                </div>

                <button
                  type="button"
                  onClick={() => setShowFilters((current) => !current)}
                  className={`flex items-center gap-2 border px-3 py-2 text-xs transition-colors ${
                    showFilters || hasActiveFilters
                      ? "border-[#315D49] bg-[#183D32] text-[#F1F1E6]"
                      : "border-[#D9DDCF] text-[#315D49] hover:bg-[#F1F1E6]"
                  }`}
                >
                  <SlidersHorizontal size={14} />
                  Filters
                  {hasActiveFilters && (
                    <span className="size-1.5 bg-[#C58A36]" />
                  )}
                </button>
              </div>

              <div className="relative">
                <Search
                  size={16}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-[#8A927F]"
                />

                <input
                  type="search"
                  value={searchQuery}
                  onChange={(event) => setSearchQuery(event.target.value)}
                  placeholder="Search origin or destination..."
                  className="h-10 w-full border border-[#D9DDCF] bg-white/70 pl-10 pr-10 text-xs text-[#183D32] outline-none transition-colors placeholder:text-[#9AA092] focus:border-[#315D49]"
                />

                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    aria-label="Clear search"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8A927F] hover:text-[#183D32]"
                  >
                    <X size={15} />
                  </button>
                )}
              </div>

              {showFilters && (
                <div className="grid grid-cols-1 gap-3 border-t border-[#E2E4D9] pt-3 sm:grid-cols-3">
                  <div>
                    <label className="mb-1.5 block text-[10px] font-semibold uppercase tracking-wider text-[#737D70]">
                      Service type
                    </label>
                    <select
                      value={serviceFilter}
                      onChange={(event) => setServiceFilter(event.target.value)}
                      className="h-10 w-full border border-[#D9DDCF] bg-white px-3 text-xs text-[#183D32] outline-none focus:border-[#315D49]"
                    >
                      <option value="all">All services</option>
                      <option value="ride">Rides</option>
                      <option value="delivery">Delivery</option>
                    </select>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-[10px] font-semibold uppercase tracking-wider text-[#737D70]">
                      Status
                    </label>
                    <select
                      value={statusFilter}
                      onChange={(event) => setStatusFilter(event.target.value)}
                      className="h-10 w-full border border-[#D9DDCF] bg-white px-3 text-xs text-[#183D32] outline-none focus:border-[#315D49]"
                    >
                      <option value="all">All statuses</option>
                      <option value="active">Active</option>
                      <option value="paused">Paused</option>
                      <option value="full">Full</option>
                      <option value="expired">Expired</option>
                    </select>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-[10px] font-semibold uppercase tracking-wider text-[#737D70]">
                      Departure date
                    </label>
                    <input
                      type="date"
                      value={dateFilter}
                      onChange={(event) => setDateFilter(event.target.value)}
                      className="h-10 w-full border border-[#D9DDCF] bg-white px-3 text-xs text-[#183D32] outline-none focus:border-[#315D49]"
                    />
                  </div>

                  {hasActiveFilters && (
                    <button
                      type="button"
                      onClick={clearFilters}
                      className="flex items-center gap-1.5 text-left text-[11px] font-semibold text-[#315D49] hover:text-[#183D32] sm:col-span-3"
                    >
                      <X size={13} />
                      Clear all filters
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* Route list */}
            <div className="min-h-0 flex-1 overflow-y-auto">
              {isLoading ? (
                <div className="flex h-full items-center justify-center text-sm text-[#7C8578]">
                  Loading your routes...
                </div>
              ) : error && routes.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center gap-3 text-center">
                  <p className="text-sm text-red-700">{error}</p>
                  <button
                    type="button"
                    onClick={loadRoutes}
                    className="bg-[#183D32] px-4 py-2 text-xs font-semibold text-[#F1F1E6]"
                  >
                    Try again
                  </button>
                </div>
              ) : routes.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center px-5 text-center">
                  <div className="mb-4 flex size-12 items-center justify-center border border-[#D9DDCF] bg-[#F1F1E6]">
                    <Route size={21} className="text-[#315D49]" />
                  </div>

                  <h3 className="text-lg font-semibold text-[#183D32]">
                    No routes published yet
                  </h3>

                  <p className="mt-2 max-w-sm text-xs leading-relaxed text-[#7C8578]">
                    Your published journeys will appear here. Create your first
                    route to start receiving ride and delivery requests.
                  </p>

                  <button
                    type="button"
                    onClick={() => setShowCreateModal(true)}
                    className="mt-5 flex items-center gap-2 bg-[#183D32] px-5 py-3 text-xs font-semibold text-[#F1F1E6] transition-colors hover:bg-[#315D49]"
                  >
                    <Plus size={15} />
                    Create your first route
                  </button>
                </div>
              ) : filteredRoutes.length === 0 ? (
                <div className="flex min-h-60 flex-col items-center justify-center px-5 text-center">
                  <Search size={22} className="mb-3 text-[#8A927F]" />
                  <h3 className="text-base font-semibold text-[#183D32]">
                    No matching routes
                  </h3>
                  <p className="mt-2 text-xs text-[#7C8578]">
                    Try changing your search or filters.
                  </p>
                  <button
                    type="button"
                    onClick={clearFilters}
                    className="mt-4 text-xs font-semibold text-[#315D49] underline underline-offset-4"
                  >
                    Clear search and filters
                  </button>
                </div>
              ) : (
                <>
                  {/* Desktop/tablet column headings */}
                  <div className="sticky top-0 z-10 hidden border-b border-[#D9DDCF] bg-[#F1F1E6] px-5 py-3 md:grid md:grid-cols-[minmax(0,2fr)_minmax(125px,0.9fr)_100px_90px_150px] md:items-center md:gap-4">
                    <span className="text-[9px] font-semibold tracking-[0.16em] text-[#8A927F]">
                      JOURNEY
                    </span>
                    <span className="text-[9px] font-semibold tracking-[0.16em] text-[#8A927F]">
                      DEPARTURE
                    </span>
                    <span className="text-[9px] font-semibold tracking-[0.16em] text-[#8A927F]">
                      STATUS
                    </span>
                    <span className="text-right text-[9px] font-semibold tracking-[0.16em] text-[#8A927F]">
                      PRICE
                    </span>
                    <span className="text-right text-[9px] font-semibold tracking-[0.16em] text-[#8A927F]">
                      ACTION
                    </span>
                  </div>

                  <div className="divide-y divide-[#E2E4D9]">
                    {filteredRoutes.map((route) => (
                      <article
                        key={route._id}
                        className="px-3 py-3 transition-colors hover:bg-[#F7F7EF] sm:px-5 md:grid md:grid-cols-[minmax(0,2fr)_minmax(125px,0.9fr)_100px_90px_150px] md:items-center md:gap-4 md:py-3.5"
                      >
                        {/* Journey */}
                        <div className="min-w-0">
                          <div className="mb-1.5 flex items-center gap-2">
                            <span className="text-[9px] font-bold uppercase tracking-[0.13em] text-[#C58A36]">
                              {route.serviceType}
                            </span>
                            <span className="text-[10px] text-[#B0B5A8]">
                              /
                            </span>
                            <span className="text-[10px] text-[#8A927F]">
                              {route.serviceType === "ride"
                                ? `${route.availableSeats ?? 0} seats`
                                : `${route.maxWeightKg ?? 0} kg max`}
                            </span>
                          </div>

                          <h3 className="wrap-break-word text-sm font-semibold leading-snug text-[#183D32]">
                            {route.origin}
                            <span className="mx-1.5 text-[#C58A36]">→</span>
                            {route.destination}
                          </h3>

                          {/* Mobile-only departure and status */}
                          <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1.5 md:hidden">
                            <span className="flex items-center gap-1.5 text-[11px] text-[#7C8578]">
                              <CalendarDays size={12} />
                              {formatDate(route.departureDate)}
                            </span>
                            <span className="flex items-center gap-1.5 text-[11px] text-[#7C8578]">
                              <Clock3 size={12} />
                              {route.departureTime}
                            </span>
                            <span
                              className={`border px-2 py-0.5 text-[9px] font-semibold capitalize ${
                                statusStyles[route.status] ??
                                "border-[#D9DDCF] text-[#737D70]"
                              }`}
                            >
                              {route.status}
                            </span>
                          </div>
                        </div>

                        {/* Departure - desktop */}
                        <div className="hidden min-w-0 md:block">
                          <p className="text-xs font-medium text-[#315D49]">
                            {formatDate(route.departureDate)}
                          </p>
                          <p className="mt-1 flex items-center gap-1 text-[10px] text-[#8A927F]">
                            <Clock3 size={11} />
                            {route.departureTime}
                          </p>
                        </div>

                        {/* Status - desktop */}
                        <div className="hidden md:block">
                          <span
                            className={`inline-flex border px-2 py-1 text-[10px] font-semibold capitalize ${
                              statusStyles[route.status] ??
                              "border-[#D9DDCF] text-[#737D70]"
                            }`}
                          >
                            {route.status}
                          </span>
                        </div>

                        {/* Price */}
                        <div className="mt-3 flex items-center justify-between border-t border-[#E2E4D9] pt-2.5 md:mt-0 md:block md:border-0 md:pt-0 md:text-right">
                          <span className="text-[10px] text-[#8A927F] md:hidden">
                            Price
                          </span>
                          <p className="text-sm font-semibold tabular-nums text-[#183D32]">
                            {route.price}{" "}
                            <span className="text-[10px] font-medium text-[#7C8578]">
                              TND
                            </span>
                          </p>
                        </div>

                        {/* Actions */}
                        <div className="mt-2 flex flex-row flex-nowrap items-center justify-end gap-1 md:mt-0">
                          {" "}
                          {route.status === "active" && (
                            <>
                              <button
                                type="button"
                                onClick={() =>
                                  handleStatusChange(route, "paused")
                                }
                                disabled={
                                  deletingId === route._id ||
                                  updatingStatusId === route._id
                                }
                                aria-label={`Pause route from ${route.origin} to ${route.destination}`}
                                title="Pause route"
                                className="flex items-center justify-center border border-[#D9DDCF] p-2 text-[#737D70] transition-colors hover:bg-[#F1F1E6] disabled:cursor-not-allowed disabled:opacity-50"
                              >
                                {updatingStatusId === route._id ? (
                                  <Clock3 size={13} className="animate-pulse" />
                                ) : (
                                  <Pause size={13} />
                                )}
                              </button>
                              <button
                                type="button"
                                onClick={() => handleStatusChange(route, "full")}
                                disabled={
                                  deletingId === route._id ||
                                  updatingStatusId === route._id
                                }
                                aria-label={`Mark route from ${route.origin} to ${route.destination} as full`}
                                title="Mark as full"
                                className="flex items-center justify-center border border-[#E8D5AD] p-2 text-[#98702C] transition-colors hover:bg-[#F8F0DE] disabled:cursor-not-allowed disabled:opacity-50"
                              >
                                {updatingStatusId === route._id ? (
                                  <Clock3 size={13} className="animate-pulse" />
                                ) : (
                                  <Check size={13} />
                                )}
                              </button>
                            </>
                          )}
                          {(route.status === "paused" || route.status === "full") && (
                            <button
                              type="button"
                              onClick={() => handleStatusChange(route, "active")}
                              disabled={
                                deletingId === route._id ||
                                updatingStatusId === route._id
                              }
                              aria-label={`Reactivate route from ${route.origin} to ${route.destination}`}
                              title="Reactivate route"
                              className="flex items-center justify-center border border-[#B9D1C0] p-2 text-[#315D49] transition-colors hover:bg-[#EAF2E9] disabled:cursor-not-allowed disabled:opacity-50"
                            >
                              {updatingStatusId === route._id ? (
                                <Clock3 size={13} className="animate-pulse" />
                              ) : (
                                <Play size={13} />
                              )}
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => setRouteToEdit(route)}
                            disabled={
                              deletingId === route._id ||
                              updatingStatusId === route._id
                            }
                            aria-label={`Edit route from ${route.origin} to ${route.destination}`}
                            className="flex items-center gap-1.5 border border-[#B9D1C0] px-3 py-2 text-[10px] font-semibold text-[#315D49] transition-colors hover:bg-[#EAF2E9] disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            <Pencil size={13} />
                           
                          </button>
                          <button
                            type="button"
                            onClick={() => setRouteToDelete(route)}
                            disabled={
                              deletingId === route._id ||
                              updatingStatusId === route._id
                            }
                            aria-label={`Delete route from ${route.origin} to ${route.destination}`}
                            className="flex items-center gap-1.5 border border-[#E5C9C2] px-3 py-2 text-[10px] font-semibold text-[#A34435] transition-colors hover:bg-[#F9ECE8] disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            <Trash2 size={13} />
                          
                          </button>
                        </div>
                      </article>
                    ))}
                  </div>
                </>
              )}
            </div>

            {/* List footer */}
            <div className="flex shrink-0 items-center justify-between gap-3 border-t border-[#D9DDCF] px-3 py-3 sm:px-5">
              <span className="text-[10px] text-[#8A927F]">
                {isLoading
                  ? "Loading routes..."
                  : `${filteredRoutes.length} of ${routes.length} route${routes.length === 1 ? "" : "s"} shown`}
              </span>

              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="text-[10px] font-semibold text-[#315D49] hover:text-[#183D32]"
                >
                  Clear filters
                </button>
              )}
            </div>
          </div>

          {error && routes.length > 0 && (
            <p className="mt-2 shrink-0 text-xs text-red-700">{error}</p>
          )}
        </div>
      </section>

      {/* WAYPOINT delete confirmation */}
      {routeToDelete && (
        <div
          className="fixed inset-0 z-100 flex items-center justify-center bg-[#102820]/65 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !deletingId) {
              setRouteToDelete(null);
            }
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-route-title"
            className="w-full max-w-md border border-[#315D49] bg-[#F1F1E6] shadow-[0_24px_80px_rgba(0,0,0,0.3)]"
          >
            <div className="flex items-center justify-between bg-[#183D32] px-5 py-4">
              <div className="flex items-center gap-3">
                <div className="flex size-9 items-center justify-center bg-[#C58A36]">
                  <Route size={18} className="text-[#183D32]" />
                </div>

                <div>
                  <p className="text-sm font-bold tracking-[0.12em] text-[#F1F1E6]">
                    WAYPOINT
                  </p>
                  <p className="text-[9px] tracking-[0.18em] text-[#C5D0C4]">
                    JOURNEY MANAGEMENT
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setRouteToDelete(null)}
                disabled={!!deletingId}
                aria-label="Close dialog"
                className="text-[#C5D0C4] transition-colors hover:text-white disabled:opacity-40"
              >
                <X size={19} />
              </button>
            </div>

            <div className="p-5 sm:p-6">
              <div className="mb-4 flex size-12 items-center justify-center border border-[#E5C9C2] bg-[#F5E5DF]">
                <Trash2 size={21} className="text-[#A34435]" />
              </div>

              <p className="mb-1 text-[10px] font-semibold tracking-[0.2em] text-[#A34435]">
                CONFIRM DELETION
              </p>

              <h2
                id="delete-route-title"
                className="text-xl font-semibold text-[#183D32]"
              >
                Remove this route?
              </h2>

              <p className="mt-2 text-sm leading-relaxed text-[#737D70]">
                This journey will be permanently removed from your published
                routes. This action cannot be undone.
              </p>

              <div className="mt-5 border border-[#D9DDCF] bg-white/70 p-4">
                <p className="text-[9px] font-semibold tracking-[0.18em] text-[#8A927F]">
                  ROUTE DETAILS
                </p>

                <p className="mt-2 wrap-break-word text-base font-semibold text-[#183D32]">
                  {routeToDelete.origin} → {routeToDelete.destination}
                </p>

                <div className="mt-2 flex flex-wrap items-center gap-2 text-[11px] text-[#737D70]">
                  <span className="capitalize">
                    {routeToDelete.serviceType}
                  </span>
                  <span>·</span>
                  <span>{formatDate(routeToDelete.departureDate)}</span>
                  <span>·</span>
                  <span>{routeToDelete.price} TND</span>
                </div>
              </div>

              <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={() => setRouteToDelete(null)}
                  disabled={!!deletingId}
                  className="border border-[#D9DDCF] px-5 py-3 text-xs font-semibold text-[#315D49] transition-colors hover:bg-white disabled:opacity-50"
                >
                  Keep route
                </button>

                <button
                  type="button"
                  onClick={handleDelete}
                  disabled={!!deletingId}
                  className="flex items-center justify-center gap-2 bg-[#A34435] px-5 py-3 text-xs font-semibold text-white transition-colors hover:bg-[#87382D] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <Trash2 size={14} />
                  {deletingId ? "Deleting..." : "Delete route"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Create route modal */}
      {showCreateModal && (
        <CreateRouteModal
          onClose={() => setShowCreateModal(false)}
          onCreated={() => {
            setShowCreateModal(false);
            void loadRoutes();
          }}
        />
      )}

      {/* Edit route modal */}
      {routeToEdit && (
        <EditRouteModal
          listing={routeToEdit}
          onClose={() => setRouteToEdit(null)}
          onUpdated={(updatedListing) => {
            setRoutes((currentRoutes) =>
              currentRoutes.map((route) =>
                route._id === updatedListing._id ? updatedListing : route,
              ),
            );
            setRouteToEdit(null);
          }}
        />
      )}
    </>
  );
}
