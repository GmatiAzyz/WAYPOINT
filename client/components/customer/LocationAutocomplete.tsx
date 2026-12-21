"use client";

import {
  useEffect,
  useRef,
  useState,
  type ReactNode,
  type KeyboardEvent,
} from "react";

export type Coordinates = {
  lat: number;
  lng: number;
};

export type LocationResult = {
  id: string;
  name: string;
  label: string;
  context: string;
  coordinates: Coordinates;
};

type LocationAutocompleteProps = {
  id: string;
  value: string;
  placeholder: string;
  onChange: (value: string) => void;
  onSelect: (location: LocationResult) => void;
  className?: string;
  inputClassName?: string;
  icon?: ReactNode;
};

export default function LocationAutocomplete({
  id,
  value,
  placeholder,
  onChange,
  onSelect,
  className = "",
  inputClassName = "",
  icon,
}: LocationAutocompleteProps) {
  const [results, setResults] = useState<LocationResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);

  const containerRef = useRef<HTMLDivElement>(null);
  const selectedRef = useRef(false);
  const userInputRef = useRef(false);

  useEffect(() => {
    if (selectedRef.current) {
      selectedRef.current = false;
      return;
    }

    // Don't search or open suggestions on initial mount.
    // Only search after the user edits this specific input.
    if (!userInputRef.current) {
      setOpen(false);
      return;
    }

    if (value.trim().length < 2) {
      setResults([]);
      setOpen(false);
      setLoading(false);
      return;
    }

    const controller = new AbortController();

    const timeout = setTimeout(async () => {
      try {
        setLoading(true);

        const response = await fetch(
          `/api/locations/autocomplete?q=${encodeURIComponent(value.trim())}`,
          { signal: controller.signal },
        );

        if (!response.ok) {
          throw new Error(`Autocomplete request failed: ${response.status}`);
        }

        const data = await response.json();

        setResults(data.features ?? []);
        setOpen(true);
        setActiveIndex(-1);
      } catch (error) {
        if (!controller.signal.aborted) {
          console.error("Location autocomplete failed:", error);
          setResults([]);
          setOpen(false);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }, 300);

    return () => {
      clearTimeout(timeout);
      controller.abort();
    };
  }, [value]);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  function selectLocation(location: LocationResult) {
    selectedRef.current = true;
    onChange(location.label);
    onSelect(location);
    setResults([]);
    setOpen(false);
    setActiveIndex(-1);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (!open || results.length === 0) return;

    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActiveIndex((current) =>
        current < results.length - 1 ? current + 1 : 0,
      );
    }

    if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex((current) =>
        current > 0 ? current - 1 : results.length - 1,
      );
    }

    if (event.key === "Enter" && activeIndex >= 0) {
      event.preventDefault();
      selectLocation(results[activeIndex]);
    }

    if (event.key === "Escape") {
      setOpen(false);
    }
  }

  return (
    <div ref={containerRef} className={`relative w-full ${className}`}>
      {icon}

      <input
        id={id}
        type="text"
        value={value}
        onChange={(event) => {
          selectedRef.current = false;
          userInputRef.current = true;
          onChange(event.target.value);
        }}
        onFocus={() => {
          if (results.length > 0) setOpen(true);
        }}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        autoComplete="off"
        role="combobox"
        aria-expanded={open}
        aria-controls={`${id}-results`}
        aria-autocomplete="list"
        className={inputClassName}
      />

      {open && (
        <div
          id={`${id}-results`}
          role="listbox"
          className="absolute left-0 right-0 top-full z-50 mt-1 max-h-64 overflow-y-auto border border-border bg-surface shadow-lg"
        >
          {loading && (
            <p className="px-3 py-3 text-xs text-muted">
              Searching locations...
            </p>
          )}

          {!loading && results.length === 0 && (
            <p className="px-3 py-3 text-xs text-muted">No locations found.</p>
          )}

          {results.map((location, index) => (
            <button
              key={location.id}
              type="button"
              role="option"
              aria-selected={activeIndex === index}
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => selectLocation(location)}
              className={`block w-full border-b border-border px-3 py-3 text-left transition-colors last:border-b-0 ${
                activeIndex === index
                  ? "bg-accent-soft"
                  : "hover:bg-accent-soft"
              }`}
            >
              <span className="block text-sm font-medium text-foreground">
                {location.name}
              </span>

              <span className="mt-0.5 block text-xs text-muted">
                {location.context || location.label}
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
