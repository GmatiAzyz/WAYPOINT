"use client";

import { useState, useCallback, useEffect, useMemo, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import type { Map as MapLibreMap } from "maplibre-gl";
import { useQuery } from "@tanstack/react-query";
import { AnimatePresence, motion } from "framer-motion";

import DiscoverSearch from "@/components/discover/DiscoverSearch";
import DiscoverEmptyState from "@/components/discover/DiscoverEmptyState";
import AvailableRoutes from "@/components/discover/AvailableRoutes";

import RouteMap from "./map/RouteMap";
import MapMarkers from "./map/MapMarkers";
import SelectedRoute from "./map/SelectedRoute";

import type { Route } from "@/types/route";
import {
  getRoutes,
  mapListingToRoute,
  type ListingFilters,
} from "@/lib/listings";

type CalculatedRoute = {
  routeId: string;
  geometry: [number, number][];
  distance: number;
  duration: number;
};

function formatDuration(seconds: number) {
  const minutes = Math.round(seconds / 60);

  if (minutes < 60) return `${minutes} min`;

  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;

  return remainingMinutes
    ? `${hours} hr ${remainingMinutes} min`
    : `${hours} hr`;
}

function DiscoverPageContent() {
  const searchParams = useSearchParams();

  const from = searchParams.get("from")?.trim() ?? "";
  const to = searchParams.get("to")?.trim() ?? "";
  const service = searchParams.get("type");

  const hasSearched = Boolean(from && to && service);

  const [selectedRoute, setSelectedRoute] = useState<Route | null>(null);
  const [mapInstance, setMapInstance] = useState<MapLibreMap | null>(null);

  const [calculatedRoute, setCalculatedRoute] =
    useState<CalculatedRoute | null>(null);

  const [routeLoading, setRouteLoading] = useState(false);
  const [routeError, setRouteError] = useState<string | null>(null);

  const handleMapLoad = useCallback((map: MapLibreMap) => {
    setMapInstance(map);
  }, []);

  const filters: ListingFilters = {
    origin: from || undefined,
    destination: to || undefined,
    serviceType:
      service === "ride" || service === "delivery" ? service : undefined,
    date: searchParams.get("date") || undefined,
  };

  const listingsQuery = useQuery({
    queryKey: ["listings", filters],
    queryFn: () => getRoutes(filters),
  });

  const routes = (listingsQuery.data ?? []).map(mapListingToRoute);

  useEffect(() => {
    if (!selectedRoute) {
      setCalculatedRoute(null);
      setRouteError(null);
      setRouteLoading(false);
      return;
    }

    const origin = selectedRoute.originCoordinates;
    const destination = selectedRoute.destinationCoordinates;
    const routeId = selectedRoute.id;

    if (!origin || !destination) {
      setCalculatedRoute(null);
      setRouteError("This route is missing its location coordinates.");
      setRouteLoading(false);
      return;
    }

    const controller = new AbortController();

    async function calculateRoute() {
      setRouteLoading(true);
      setRouteError(null);
      setCalculatedRoute(null);

      try {
        const response = await fetch("/api/routes/directions", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ origin, destination }),
          signal: controller.signal,
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || "Could not calculate route.");
        }

        setCalculatedRoute({
          routeId,
          geometry: data.geometry,
          distance: data.distance,
          duration: data.duration,
        });
      } catch (error) {
        if (error instanceof Error && error.name === "AbortError") return;

        setRouteError(
          error instanceof Error
            ? error.message
            : "Something went wrong calculating the route.",
        );
      } finally {
        if (!controller.signal.aborted) {
          setRouteLoading(false);
        }
      }
    }

    calculateRoute();

    return () => controller.abort();
  }, [selectedRoute]);

  const activeCalculatedRoute =
    selectedRoute && calculatedRoute?.routeId === selectedRoute.id
      ? calculatedRoute
      : null;

  const routeForMap = useMemo(
    () =>
      selectedRoute
        ? {
            ...selectedRoute,
            geometry: activeCalculatedRoute?.geometry,
          }
        : null,
    [selectedRoute, activeCalculatedRoute],
  );

  function selectRoute(route: Route) {
    setSelectedRoute(route);
  }

  function selectProvider(route: Route) {
    setSelectedRoute(route);
  }

  return (
    <section className="min-h-[calc(100dvh-var(--navbar-height))] overflow-x-hidden lg:h-[calc(100dvh-var(--navbar-height))] lg:min-h-0 lg:overflow-hidden">
      <style jsx global>{`
        @media (max-width: 1023px) {
          .discover-map .maplibregl-ctrl-group button {
            width: 44px;
            height: 44px;
          }

          .discover-map .maplibregl-ctrl-attrib-button {
            width: 44px;
            height: 44px;
          }
        }
      `}</style>
      <div className="grid min-h-full min-w-0 grid-cols-1 gap-3 p-3 pb-[calc(env(safe-area-inset-bottom)+0.75rem)] sm:gap-4 sm:p-4 sm:pb-[calc(env(safe-area-inset-bottom)+1rem)] lg:h-full lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:overflow-hidden">
        {/* Left column */}
        <div className="flex min-w-0 flex-col gap-3 sm:gap-4 lg:min-h-0">
          {/* Search card */}
          <Suspense
            fallback={
              <div className="border border-[#285D4D] bg-forest p-3 shadow-[0_14px_30px_rgba(0,0,0,0.22),0_4px_10px_rgba(0,0,0,0.12),inset_0_1px_0_rgba(255,255,255,0.12)]" />
            }
          >
            <DiscoverSearch />
          </Suspense>

          {/* Results panel */}
          <div className="flex h-[min(62dvh,38rem)] min-h-96 min-w-0 flex-none flex-col border border-[#D8D4C6] bg-[#F1EFE4] shadow-[0_12px_32px_rgba(25,52,44,0.12),0_3px_8px_rgba(25,52,44,0.06),inset_0_1px_0_rgba(255,255,255,0.55)] lg:h-auto lg:min-h-0 lg:flex-1">
            <div className="min-h-0 flex-1 p-3 sm:p-5">
              <AnimatePresence mode="sync">
                {!hasSearched ? (
                  <motion.div
                    key="empty"
                    className="h-full min-h-0"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{
                      duration: 0.28,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                  >
                    <DiscoverEmptyState />
                  </motion.div>
                ) : (
                  <motion.div
                    key="results"
                    className="h-full min-h-0"
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{
                      duration: 0.38,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                  >
                    {listingsQuery.isLoading ? (
                      <div className="flex h-full items-center justify-center text-sm text-muted">
                        Loading routes...
                      </div>
                    ) : listingsQuery.isError ? (
                      <div className="flex h-full flex-col items-center justify-center px-6 text-center">
                        <p className="font-semibold text-foreground">
                          Couldn't load routes
                        </p>

                        <p className="mt-2 max-w-64 text-sm text-muted">
                          Check your connection and try searching again.
                        </p>

                        <button
                          type="button"
                          onClick={() => listingsQuery.refetch()}
                          className="mt-4 bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-primary-hover"
                        >
                          Try again
                        </button>
                      </div>
                    ) : (
                      <Suspense
                        fallback={
                          <div className="flex h-full items-center justify-center text-sm text-muted">
                            Loading routes...
                          </div>
                        }
                      >
                        <AvailableRoutes
                          routes={routes}
                          onSelectRoute={selectRoute}
                          onSelectProvider={selectProvider}
                          onClearSelectedRoute={() => setSelectedRoute(null)}
                        />
                      </Suspense>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>

        {/* Map panel */}
        <div className="discover-map relative h-[min(56dvh,34rem)] min-h-72 min-w-0 overflow-hidden border border-[#D5DFD8] bg-map-background shadow-[0_12px_32px_rgba(25,52,44,0.12),0_3px_8px_rgba(25,52,44,0.06),inset_0_1px_0_rgba(255,255,255,0.45)] lg:h-auto lg:min-h-0">
          <div className="absolute left-3 top-3 z-10 sm:left-4 sm:top-4">
            <p className="text-sm font-semibold text-forest">Explore the map</p>
          </div>

          <RouteMap onMapLoad={handleMapLoad} />

          {selectedRoute && (
            <div className="absolute bottom-3 left-3 right-3 z-10 w-auto max-w-64 border border-border bg-surface p-4 shadow-lg sm:bottom-4 sm:left-4 sm:right-auto sm:w-64">
              {routeLoading ? (
                <p className="text-sm text-muted">
                  Calculating shortest route...
                </p>
              ) : routeError ? (
                <p className="text-sm text-danger">{routeError}</p>
              ) : activeCalculatedRoute ? (
                <>
                  <p className="text-xs font-semibold uppercase tracking-wider text-muted">
                    Shortest road route
                  </p>

                  <div className="mt-2 flex items-baseline gap-2">
                    <span className="text-2xl font-semibold text-foreground">
                      {activeCalculatedRoute.distance.toFixed(1)}
                    </span>
                    <span className="text-sm text-muted">km</span>
                  </div>

                  <p className="mt-1 text-sm text-muted">
                    Approximately{" "}
                    {formatDuration(activeCalculatedRoute.duration)}
                  </p>
                </>
              ) : null}
            </div>
          )}

          {mapInstance && (
            <MapMarkers
              map={mapInstance}
              routes={routes}
              selectedRouteId={selectedRoute?.id ?? null}
            />
          )}

          {mapInstance && (
            <SelectedRoute map={mapInstance} route={routeForMap} />
          )}
        </div>
      </div>
    </section>
  );
}

export default function DiscoverPage() {
  return (
    <Suspense
      fallback={<div className="h-[calc(100dvh-var(--navbar-height))]" />}
    >
      <DiscoverPageContent />
    </Suspense>
  );
}
