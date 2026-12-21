"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { geoBounds, geoContains, geoMercator } from "d3-geo";
import { feature } from "topojson-client";
import world from "world-atlas/countries-50m.json";

const WIDTH = 1200;
const HEIGHT = 600;
const GRID_SIZE = 5;
const DOT_RADIUS = 1.8;
const MAX_JOURNEYS = 5;
const SPAWN_INTERVAL = 700;
const roundCoordinate = (value: number) => Math.round(value * 1000) / 1000;

type Point = { x: number; y: number };

type Journey = {
  id: number;
  start: Point;
  end: Point;
  height: number;
};

const SAMPLES = 56;

const arcPoint = (s: Point, e: Point, h: number, t: number): Point => ({
  x: s.x + (e.x - s.x) * t,
  y: s.y + (e.y - s.y) * t - 4 * h * t * (1 - t),
});

function JourneyLayer({
  journey,
  onDone,
}: {
  journey: Journey;
  onDone: (id: number) => void;
}) {
  const glowRef = useRef<SVGPathElement>(null);
  const trailRef = useRef<SVGPathElement>(null);
  const shadowRef = useRef<SVGEllipseElement>(null);

  useEffect(() => {
    const FLIGHT = 2200;
    const FADE = 200;
    const TRAIL = 0.3;
    const { start, end, height } = journey;

    const pts = Array.from({ length: SAMPLES + 1 }, (_, i) =>
      arcPoint(start, end, height, i / SAMPLES),
    );

    const fmt = (p: Point) => `${p.x.toFixed(1)} ${p.y.toFixed(1)}`;

    let frame = 0;
    let t0: number | undefined;

    const animate = (now: number) => {
      if (t0 === undefined) t0 = now;

      const elapsed = now - t0;
      const p = Math.min(elapsed / FLIGHT, 1);
      const altitude = 4 * p * (1 - p);

      // Trail
      const tail = Math.max(0, p - TRAIL);
      const list: Point[] = [arcPoint(start, end, height, tail)];

      for (
        let i = Math.ceil(tail * SAMPLES);
        i <= Math.floor(p * SAMPLES);
        i++
      ) {
        list.push(pts[i]);
      }

      list.push(arcPoint(start, end, height, p));

      const d = "M " + list.map(fmt).join(" L ");

      const fade =
        elapsed > FLIGHT ? 1 - Math.min((elapsed - FLIGHT) / FADE, 1) : 1;

      for (const el of [glowRef.current, trailRef.current]) {
        if (!el) continue;
        el.setAttribute("d", d);
        el.style.opacity = String(fade);
      }

      // Ground shadow
      const shadow = shadowRef.current;

      if (shadow) {
        shadow.setAttribute("cx", String(start.x + (end.x - start.x) * p));
        shadow.setAttribute("cy", String(start.y + (end.y - start.y) * p));
        shadow.setAttribute("rx", String(6 - 2 * altitude));
        shadow.setAttribute("ry", String(2.5 - altitude));

        shadow.style.opacity =
          p < 1 ? String(0.35 * (1 - 0.6 * altitude)) : "0";
      }

      if (elapsed < FLIGHT + FADE) {
        frame = requestAnimationFrame(animate);
      } else {
        onDone(journey.id);
      }
    };

    frame = requestAnimationFrame(animate);

    return () => cancelAnimationFrame(frame);
  }, [journey, onDone]);

  return (
    <g>
      <ellipse ref={shadowRef} rx="6" ry="2.5" fill="#0F2A20" opacity="0" />

      <path
        ref={glowRef}
        fill="none"
        stroke="#D49A38"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity="0"
      />

      <path
        ref={trailRef}
        fill="none"
        stroke="#D49A38"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity="0"
      />
    </g>
  );
}

export default function Map() {
  const [dots, setDots] = useState<Point[]>([]);
  const [mapReady, setMapReady] = useState(false);

  const [journeys, setJourneys] = useState<Journey[]>([]);
  const nextId = useRef(1);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Prepare Tunisia geometry and projection
  const map = useMemo(() => {
    const topology = world as any;
    const countries = feature(topology, topology.objects.countries) as any;

    const tunisia = countries.features.find(
      (country: any) => String(country.id).padStart(3, "0") === "788",
    );

    if (!tunisia) {
      console.error("Tunisia boundary not found");

      return {
        boundary: null,
        projection: null,
        bounds: null,
      };
    }

    const projection = geoMercator().fitExtent(
      [
        [45, 35],
        [WIDTH - 45, HEIGHT - 35],
      ],
      tunisia,
    );

    return {
      boundary: tunisia,
      projection,
      bounds: geoBounds(tunisia),
    };
  }, []);

  // Generate map dots in batches instead of blocking one frame
  useEffect(() => {
    if (!map.boundary || !map.projection) return;

    const generatedDots: Point[] = [];

    const columns = WIDTH / GRID_SIZE;
    const rows = HEIGHT / GRID_SIZE;
    const total = columns * rows;

    let index = 0;
    let frame = 0;

    const generateBatch = () => {
      const batchEnd = Math.min(index + 250, total);

      for (; index < batchEnd; index++) {
        const column = index % columns;
        const row = Math.floor(index / columns);

        const point = {
          x: column * GRID_SIZE + GRID_SIZE / 2,
          y: row * GRID_SIZE + GRID_SIZE / 2,
        };

        const coordinates = map.projection!.invert?.([point.x, point.y]);

        if (coordinates && geoContains(map.boundary, coordinates)) {
          generatedDots.push(point);
        }
      }

      if (index < total) {
        frame = requestAnimationFrame(generateBatch);
      } else {
        setDots(generatedDots);
        setMapReady(true);
      }
    };

    frame = requestAnimationFrame(generateBatch);

    return () => cancelAnimationFrame(frame);
  }, [map]);

  // Draw static map dots on Canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || dots.length === 0) return;

    const context = canvas.getContext("2d");
    if (!context) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    canvas.width = WIDTH * dpr;
    canvas.height = HEIGHT * dpr;

    context.setTransform(dpr, 0, 0, dpr, 0, 0);
    context.clearRect(0, 0, WIDTH, HEIGHT);

    context.fillStyle = "#267A5B";
    context.globalAlpha = 1;
    context.beginPath();

    for (const dot of dots) {
      context.moveTo(dot.x + DOT_RADIUS, dot.y);
      context.arc(dot.x, dot.y, DOT_RADIUS, 0, Math.PI * 2);
    }

    context.fill();
  }, [dots]);

  const removeJourney = useCallback((id: number) => {
    setJourneys((current) => current.filter((journey) => journey.id !== id));
  }, []);

  // Start journeys only after the dotted map is ready
  useEffect(() => {
    if (!mapReady || !map.boundary || !map.projection || !map.bounds) {
      return;
    }

    const [[minLongitude, minLatitude], [maxLongitude, maxLatitude]] =
      map.bounds;

    const choosePoint = (other?: Point): Point | null => {
      for (let attempt = 0; attempt < 2000; attempt += 1) {
        const coordinates: [number, number] = [
          minLongitude + Math.random() * (maxLongitude - minLongitude),
          minLatitude + Math.random() * (maxLatitude - minLatitude),
        ];

        if (!geoContains(map.boundary, coordinates)) continue;

        const projected = map.projection!(coordinates);

        if (
          !projected ||
          projected[0] < 0 ||
          projected[0] >= 900 ||
          projected[1] < 0 ||
          projected[1] >= 560 * (2 / 3)
        ) {
          continue;
        }

        const point = {
          x: roundCoordinate(projected[0]),
          y: roundCoordinate(projected[1]),
        };

        if (other && Math.hypot(point.x - other.x, point.y - other.y) < 75) {
          continue;
        }

        return point;
      }

      return null;
    };

    const spawn = () => {
      const start = choosePoint();
      const end = start ? choosePoint(start) : null;

      if (!start || !end) return;

      const distance = Math.hypot(end.x - start.x, end.y - start.y);

      const height = Math.min(Math.max(distance * 0.55, 45), 170);

      const id = nextId.current++;

      setJourneys((current) =>
        current.length >= MAX_JOURNEYS
          ? current
          : [...current, { id, start, end, height }],
      );
    };

    spawn();

    const interval = setInterval(spawn, SPAWN_INTERVAL);

    return () => clearInterval(interval);
  }, [map, mapReady]);

  return (
    <div className="relative h-full w-full">
      {/* Static map dots */}
      <canvas
        ref={canvasRef}
        width={WIDTH}
        height={HEIGHT}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full"
      />

      {/* Animated journeys */}
      <svg
        viewBox="0 0 1200 600"
        className="relative h-full w-full overflow-visible"
        preserveAspectRatio="xMidYMid meet"
        role="img"
        aria-label="Dotted map of Tunisia with animated journeys"
      >
        {journeys.map((journey) => (
          <JourneyLayer
            key={journey.id}
            journey={journey}
            onDone={removeJourney}
          />
        ))}
      </svg>
    </div>
  );
}
