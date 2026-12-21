"use client";

import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
} from "react";
import { useSearchParams } from "next/navigation";
import {
  ArrowRight,
  Bike,
  CarFront,
  CheckCircle2,
  ChevronsDown,
  Clock3,
  Star,
  Truck,
} from "lucide-react";

import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from "framer-motion";

import type { Route } from "@/types/route";
import RouteDetailsCard from "./RouteDetailsCard";
import ProviderPreview from "./ProviderPreview";

type AvailableRoutesProps = {
  routes: Route[];
  onSelectRoute: (route: Route) => void;
  onSelectProvider: (route: Route) => void;
  onClearSelectedRoute: () => void;
};

type ContentView = "deck" | "details" | "provider";

/* Scroll distance required to land one ticket onto the stack. */
const STEP = 280;

/* Maximum number of tickets that remain visible in the deck. */
const MAX_VISIBLE = 5;

const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

/* Gentle overshoot so each ticket lands with a small "slap". */
function easeOutBack(u: number) {
  const c1 = 1.1;
  const c3 = c1 + 1;
  const v = u - 1;

  return 1 + c3 * v * v * v + c1 * v * v;
}

/**
 * Pose of a ticket relative to its landing moment.
 *
 * t < -1  → waiting below the stage
 * -1..0   → flying in and landing
 * t >= 0  → landed and receding into the stack
 */
function ticketPose(t: number, entryY: number) {
  if (t >= 0) {
    const depth = Math.min(t, MAX_VISIBLE - 0.8);

    return {
      x: depth * 5,
      y: -depth * 15,
      z: -depth * 38,
      rx: depth * 1.4,
      s: 1 - depth * 0.035,
      opacity: clamp(1 - (t - (MAX_VISIBLE - 1.6)) / 0.8, 0, 1),
      veil: Math.min(0.18, depth * 0.05),
    };
  }

  const u = clamp(t + 1, 0, 1);
  const inv = 1 - easeOutBack(u);

  return {
    x: 0,
    y: entryY * inv,
    z: 90 * inv,
    rx: -10 * inv,
    s: 1 + 0.06 * inv,
    opacity: clamp(u * 2.5, 0, 1),
    veil: 0,
  };
}

function poseTransform(t: number, entryY: number) {
  const { x, y, z, rx, s } = ticketPose(t, entryY);
  const sign = y < 0 ? "-" : "+";

  return `translate3d(${x.toFixed(2)}px, calc(-50% ${sign} ${Math.abs(y).toFixed(2)}px), ${z.toFixed(2)}px) rotateX(${rx.toFixed(3)}deg) scale(${s.toFixed(4)})`;
}

/* -------------------------------------------------------------------------- */
/* Ticket content                                                             */
/* -------------------------------------------------------------------------- */

function RouteTicket({
  route,
  onSelectRoute,
  onSelectProvider,
  tabIndex = 0,
}: {
  route: Route;
  onSelectRoute: (route: Route) => void;
  onSelectProvider: (route: Route) => void;
  tabIndex?: number;
}) {
  const providerAvatar = (size = "size-11") =>
    route.provider.photo ? (
      <img
        src={route.provider.photo}
        alt={route.provider.name}
        className={`${size} shrink-0 rounded-full object-cover`}
      />
    ) : (
      <div
        className={`${size} flex shrink-0 items-center justify-center rounded-full border border-accent/30 bg-accent-soft font-bold text-warning`}
      >
        {route.provider.initials}
      </div>
    );

  return (
    <motion.article
      layout
      transition={{
        layout: {
          type: "spring",
          stiffness: 240,
          damping: 28,
          mass: 0.8,
        },
      }}
      className="group relative w-full overflow-hidden border border-border/70 bg-surface shadow-[0_6px_18px_rgba(25,52,44,0.07),0_1px_3px_rgba(25,52,44,0.04)]"
    >
      <div className="relative p-5">
        <button
          type="button"
          tabIndex={tabIndex}
          onClick={() => onSelectRoute(route)}
          aria-label={`View route from ${route.from} to ${route.to}`}
          className="absolute inset-0 z-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-primary"
        />

        <div className="pointer-events-none relative z-10">
          {/* Provider */}
          <div className="mb-5 flex items-center justify-between gap-3">
            <button
              type="button"
              tabIndex={tabIndex}
              onClick={() => onSelectProvider(route)}
              className="pointer-events-auto flex min-w-0 cursor-pointer items-center gap-3 text-left"
            >
              {providerAvatar()}

              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-foreground">
                  {route.provider.name}
                </p>

                <div className="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-muted">
                  <span className="flex items-center gap-1">
                    <Star size={12} className="fill-accent text-accent" />
                    {route.provider.rating}
                  </span>
                  <span>·</span>
                  <span>{route.provider.trips} trips</span>

                  {route.provider.verified && (
                    <>
                      <span>·</span>
                      <span className="flex items-center gap-1 text-primary">
                        <CheckCircle2 size={12} />
                        Verified
                      </span>
                    </>
                  )}
                </div>
              </div>
            </button>

            {route.type === "ride" && (
              <span className="flex size-8 shrink-0 items-center justify-center text-muted">
                {route.provider.vehicleType === "Bike" ? (
                  <Bike size={19} />
                ) : route.provider.vehicleType === "Van" ? (
                  <Truck size={19} />
                ) : (
                  <CarFront size={19} />
                )}
              </span>
            )}
          </div>

          {/* Route */}
          <div className="mb-5 grid grid-cols-[1fr_auto_1fr] items-center gap-3">
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-foreground">
                {route.from}
              </p>
              <p className="mt-1 text-xs text-muted">
                {route.date} · {route.time}
              </p>
            </div>

            <div className="flex flex-col items-center gap-3 px-2">
              <span className="whitespace-nowrap text-xs font-semibold text-forest">
                {route.duration}
              </span>
              <span className="whitespace-nowrap text-[10px] font-medium uppercase tracking-wider text-muted">
                Direct route
              </span>
            </div>

            <div className="min-w-0 text-right">
              <p className="truncate text-sm font-semibold text-foreground">
                {route.to}
              </p>
              <p className="mt-1 text-xs text-muted">Destination</p>
            </div>
          </div>

          <div className="mb-4 border-t border-dashed border-border" />

          {/* Price and availability */}
          <div className="flex items-end justify-between gap-3">
            <div className="space-y-1.5">
              <p className="text-xs font-medium uppercase tracking-wider text-muted">
                Availability
              </p>
              <p className="text-sm font-semibold text-foreground">
                {route.availability}
              </p>
              <div className="flex items-center gap-1 text-xs text-muted">
                <Clock3 size={12} />
                {route.time} departure
              </div>
            </div>

            <div className="text-right">
              <p className="text-2xl font-bold tracking-tight text-forest">
                {route.price}
                <span className="ml-1 text-sm font-semibold">TND</span>
              </p>
              <p className="text-xs text-muted">{route.priceLabel}</p>
            </div>
          </div>
        </div>

        <div className="pointer-events-none absolute bottom-0 left-0 h-0.5 w-0 bg-accent transition-all duration-300 group-hover:w-full" />
      </div>
    </motion.article>
  );
}

/* -------------------------------------------------------------------------- */
/* Stacked ticket positioning                                                 */
/* -------------------------------------------------------------------------- */

function StackTicket({
  route,
  index,
  progress,
  entryY,
  isActive,
  onSelectRoute,
  onSelectProvider,
}: {
  route: Route;
  index: number;
  progress: MotionValue<number>;
  entryY: number;
  isActive: boolean;
  onSelectRoute: (route: Route) => void;
  onSelectProvider: (route: Route) => void;
}) {
  const transform = useTransform(progress, (p) =>
    poseTransform(p - index, entryY),
  );

  const opacity = useTransform(
    progress,
    (p) => ticketPose(p - index, entryY).opacity,
  );

  const veil = useTransform(
    progress,
    (p) => ticketPose(p - index, entryY).veil,
  );

  return (
    <motion.div
      aria-hidden={!isActive}
      className="absolute left-3 right-3 top-1/2"
      style={{
        transform,
        opacity,
        zIndex: 100 + index,
        pointerEvents: isActive ? "auto" : "none",
        transformOrigin: "center center",
        willChange: "transform, opacity",
      }}
    >
      <RouteTicket
        route={route}
        onSelectRoute={onSelectRoute}
        onSelectProvider={onSelectProvider}
        tabIndex={isActive ? 0 : -1}
      />

      {/* Depth veil */}
      <motion.div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-forest"
        style={{ opacity: veil }}
      />
    </motion.div>
  );
}

/* -------------------------------------------------------------------------- */
/* Ticket deck and scroll physics                                             */
/* -------------------------------------------------------------------------- */

function TicketDeck({
  routes,
  onSelectRoute,
  onSelectProvider,
}: {
  routes: Route[];
  onSelectRoute: (route: Route) => void;
  onSelectProvider: (route: Route) => void;
}) {
  const count = routes.length;
  const scrollRef = useRef<HTMLDivElement>(null);

  const [stageHeight, setStageHeight] = useState(520);
  const [active, setActive] = useState(0);

  const reducedMotion = useReducedMotion();

  const { scrollY } = useScroll({
    container: scrollRef,
  });

  const smoothY = useSpring(scrollY, {
    stiffness: 170,
    damping: 26,
    mass: 0.6,
    restDelta: 0.01,
  });

  /* Never let the animation progress beyond the final ticket. */
  const progress = useTransform(smoothY, (y) => clamp(y / STEP, 0, count - 1));

  const hintOpacity = useTransform(progress, [0, 0.3], [1, 0]);

  const safeActive = clamp(active, 0, count - 1);

  useMotionValueEvent(progress, "change", (value) => {
    const next = clamp(Math.round(value), 0, count - 1);

    setActive((prev) => (prev === next ? prev : next));
  });

  /*
   * The stage must match the actual scroll viewport height.
   * Do not apply a minimum height here.
   */
  useIsomorphicLayoutEffect(() => {
    const el = scrollRef.current;
    if (!el) return;

    const measure = () => {
      setStageHeight(el.clientHeight);
    };

    measure();

    if (typeof ResizeObserver === "undefined") {
      window.addEventListener("resize", measure);

      return () => {
        window.removeEventListener("resize", measure);
      };
    }

    const observer = new ResizeObserver(measure);
    observer.observe(el);

    return () => observer.disconnect();
  }, []);

  const goTo = (index: number) => {
    const el = scrollRef.current;
    if (!el) return;

    el.scrollTo({
      top: clamp(index, 0, count - 1) * STEP,
      behavior: "auto",
    });
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (count < 2) return;

    let target: number | null = null;

    switch (event.key) {
      case "ArrowDown":
      case "ArrowRight":
      case "PageDown":
        target = safeActive + 1;
        break;

      case "ArrowUp":
      case "ArrowLeft":
      case "PageUp":
        target = safeActive - 1;
        break;

      case "Home":
        target = 0;
        break;

      case "End":
        target = count - 1;
        break;
    }

    if (target !== null) {
      event.preventDefault();
      goTo(target);
    }
  };

  /* Reduced motion: use a normal accessible scrolling list. */
  if (reducedMotion) {
    return (
      <div
        ref={scrollRef}
        role="region"
        aria-label="Available routes"
        className="route-deck-scroll min-h-0 flex-1 overflow-y-auto overscroll-contain px-2 pb-4"
      >
        <div className="mx-auto flex w-full max-w-135 flex-col gap-4 pt-1">
          {routes.map((route) => (
            <RouteTicket
              key={route.id}
              route={route}
              onSelectRoute={onSelectRoute}
              onSelectProvider={onSelectProvider}
            />
          ))}
        </div>
      </div>
    );
  }

  /*
   * The scroll runway consists of:
   * - One full viewport for the pinned stage.
   * - One STEP for every additional ticket.
   */
  const travelDistance = (count - 1) * STEP;
  const contentHeight = stageHeight + travelDistance;

  const entryY = stageHeight / 2 + 170;

  const windowStart = safeActive - (MAX_VISIBLE + 1);
  const windowEnd = safeActive + 2;

  return (
    <div
      ref={scrollRef}
      tabIndex={0}
      role="region"
      aria-label={`Route tickets, ${count} available. Scroll to stack them one by one.`}
      onKeyDown={handleKeyDown}
      className="route-deck-scroll relative min-h-0 flex-1 snap-y snap-proximity overflow-y-auto overscroll-contain focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary"
    >
      <div className="relative" style={{ height: contentHeight }}>
        {/* One snap point per ticket */}
        {routes.map((route, index) => (
          <div
            key={route.id}
            aria-hidden
            className="pointer-events-none absolute left-0 h-px w-px snap-start"
            style={{ top: index * STEP }}
          />
        ))}

        {/* Pinned camera stage */}
        <div
          className="sticky top-0 overflow-hidden"
          style={{ height: stageHeight }}
        >
          {/* Camera */}
          <div
            className="relative mx-auto h-full w-full max-w-135"
            style={{
              perspective: "1200px",
              perspectiveOrigin: "50% 45%",
            }}
          >
            {routes.map((route, index) =>
              index < windowStart || index > windowEnd ? null : (
                <StackTicket
                  key={route.id}
                  route={route}
                  index={index}
                  progress={progress}
                  entryY={entryY}
                  isActive={index === safeActive}
                  onSelectRoute={onSelectRoute}
                  onSelectProvider={onSelectProvider}
                />
              ),
            )}
          </div>

          {/* Scroll hint */}
          {count > 1 && (
            <motion.div
              style={{ opacity: hintOpacity }}
              className="pointer-events-none absolute inset-x-0 bottom-3 z-400 flex justify-center px-3"
            >
              <motion.span
                animate={{ y: [0, 5, 0] }}
                transition={{
                  duration: 1.8,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
                className="flex items-center gap-2 rounded-full border border-border/60 bg-surface/75 px-4 py-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-muted shadow-[0_8px_24px_rgba(25,52,44,0.12)] backdrop-blur-md"
              >
                <ChevronsDown size={14} className="text-accent" />
                Scroll to stack tickets
              </motion.span>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Available routes                                                           */
/* -------------------------------------------------------------------------- */

export default function AvailableRoutes({
  routes,
  onSelectRoute,
  onSelectProvider,
  onClearSelectedRoute,
}: AvailableRoutesProps) {
  const searchParams = useSearchParams();

  const from = searchParams.get("from")?.trim() ?? "";
  const to = searchParams.get("to")?.trim() ?? "";
  const service = searchParams.get("type")?.trim() ?? "";

  const hasSearch = Boolean(from && to);

  // Filtering is performed by the backend.
  const matchingRoutes = routes;

  const searchKey = `${from.toLowerCase()}|${to.toLowerCase()}|${service}`;

  const [view, setView] = useState<ContentView>("deck");
  const [selectedRoute, setSelectedRoute] = useState<Route | null>(null);
  const [providerReturnView, setProviderReturnView] =
    useState<ContentView>("deck");

  // Reset the selected content when the search changes.
  useEffect(() => {
    setView("deck");
    setSelectedRoute(null);
    setProviderReturnView("deck");
  }, [searchKey]);

  function openDetails(route: Route) {
    setSelectedRoute(route);
    onSelectRoute(route);
    setView("details");
  }

  function openProvider(route: Route) {
    setSelectedRoute(route);
    onSelectProvider(route);
    setProviderReturnView(view);
    setView("provider");
  }

 function backToDeck() {
   setView("deck");
   setSelectedRoute(null);
   onClearSelectedRoute();
 }
  function backFromProvider() {
    setView(providerReturnView);

    if (providerReturnView === "deck") {
      setSelectedRoute(null);
      onClearSelectedRoute();
    }
  }

  return (
    <div className="flex h-full min-h-0 flex-col bg-transparent text-foreground">
      {" "}
      <style>{`
        .route-deck-scroll {
          scrollbar-width: none;
          -ms-overflow-style: none;
        }

        .route-deck-scroll::-webkit-scrollbar {
          display: none;
        }
      `}</style>
      {!hasSearch ? (
        <div className="flex min-h-0 flex-1 flex-col items-center justify-center px-6 text-center">
          <div className="mb-5 flex size-14 items-center justify-center border border-accent/25 bg-accent-soft text-warning">
            <CarFront size={25} />
          </div>

          <p className="text-lg font-semibold tracking-tight text-forest">
            Explore routes
          </p>

          <p className="mt-2 max-w-64 text-sm leading-relaxed text-muted">
            Choose your departure and destination above to discover available
            rides and deliveries.
          </p>

          <div className="mt-6 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-primary">
            <span className="h-px w-6 bg-accent/60" />
            Your next journey starts here
            <span className="h-px w-6 bg-accent/60" />
          </div>
        </div>
      ) : matchingRoutes.length === 0 ? (
        <div className="flex min-h-0 flex-1 flex-col">
          <div className="mb-5 flex shrink-0 items-center justify-between border-b border-border pb-4">
            <div>
              <h2 className="text-lg font-semibold tracking-tight text-forest">
                Available routes
              </h2>
              <p className="mt-1 text-sm text-muted">
                {from} <ArrowRight className="mx-1 inline" size={12} /> {to}
              </p>
            </div>
            <span className="text-xs font-medium tabular-nums text-muted">
              00 Routes
            </span>
          </div>

          <div className="flex min-h-60 flex-1 flex-col items-center justify-center border border-dashed border-border bg-surface-soft px-6 text-center">
            <div className="mb-3 flex size-12 items-center justify-center bg-accent-soft text-warning">
              <CarFront size={21} />
            </div>

            <p className="font-semibold text-foreground">No routes found</p>

            <p className="mt-1 max-w-56 text-sm text-muted">
              No active listings match this search. Try another route.
            </p>
          </div>
        </div>
      ) : (
        <div className="relative min-h-0 flex-1">
          {/* Deck screen: kept mounted to preserve scroll position. */}
          <div
            className="absolute inset-0 flex min-h-0 flex-col"
            aria-hidden={view !== "deck"}
            style={{
              visibility: view === "deck" ? "visible" : "hidden",
              pointerEvents: view === "deck" ? "auto" : "none",
            }}
          >
            {/* Deck header */}
            <div className="mb-5 flex shrink-0 items-center justify-between">
              <div>
                <h2 className="text-lg font-semibold tracking-tight text-forest">
                  Available routes
                </h2>

                <p className="mt-1 text-sm text-muted">
                  {from} <ArrowRight className="mx-1 inline" size={12} /> {to}
                </p>
              </div>

              <div className="flex items-center gap-2 text-xs font-medium tabular-nums text-muted">
                <span className="size-1.5 rounded-full bg-accent" />
                <span>
                  {matchingRoutes.length.toString().padStart(2, "0")} Routes
                </span>
              </div>
            </div>

            <TicketDeck
              key={searchKey}
              routes={matchingRoutes}
              onSelectRoute={openDetails}
              onSelectProvider={openProvider}
            />
          </div>

          {/* Full-screen content transitions: header and body together. */}
          <AnimatePresence mode="wait" initial={false}>
            {view === "details" && selectedRoute && (
              <motion.div
                key="route-details"
                initial={{ opacity: 0, x: 24 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -24 }}
                transition={{
                  duration: 0.24,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="absolute inset-0 min-h-0"
              >
                <RouteDetailsCard
                  route={selectedRoute}
                  onBack={backToDeck}
                  onOpenProvider={() => openProvider(selectedRoute)}
                />
              </motion.div>
            )}

            {view === "provider" && selectedRoute && (
              <motion.div
                key="provider-preview"
                initial={{ opacity: 0, x: 24 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -24 }}
                transition={{
                  duration: 0.24,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="absolute inset-0 min-h-0"
              >
                <ProviderPreview
                  route={selectedRoute}
                  onBack={backFromProvider}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}
