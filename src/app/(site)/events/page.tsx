"use client";

import { useEffect, useMemo, useState } from "react";

import { EventCard } from "@/components/EventCard";
import { FilterSelect, SearchFilterBar } from "@/components/SearchFilterBar";
import { api } from "@/lib/api";
import { ACTIVITY_LABELS } from "@/lib/format";
import { useAsync, useDebounced, useWilayas } from "@/lib/hooks";
import type { EventRead } from "@/lib/types";

const PAGE_SIZE = 9;

interface Filters {
  activity_type: string;
  wilaya: string;
  availability: string; // "" | "available"
  near: string; // "" | "25" | "50" | "100" (km around the browser's location)
}

const EMPTY: Filters = { activity_type: "", wilaya: "", availability: "", near: "" };

function getPosition(): Promise<GeolocationPosition> {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) reject(new Error("Location is not available in this browser"));
    else navigator.geolocation.getCurrentPosition(resolve, () => reject(new Error("Location permission denied")));
  });
}

export default function EventsPage() {
  const wilayas = useWilayas();
  const [query, setQuery] = useState("");
  const q = useDebounced(query.trim());
  const [filters, setFilters] = useState<Filters>(EMPTY);
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [geoError, setGeoError] = useState<string | null>(null);
  const [moreError, setMoreError] = useState<string | null>(null);
  const [loadingMore, setLoadingMore] = useState(false);

  const activeFilters = Object.values(filters).filter(Boolean).length;
  const set = (k: keyof Filters) => (v: string) => {
    if (k === "near") setGeoError(null);
    setMoreError(null);
    setFilters((f) => ({ ...f, [k]: v }));
  };

  // "Near me" needs the browser's position.
  useEffect(() => {
    if (!filters.near || coords) return;
    getPosition()
      .then((p) => setCoords({ lat: p.coords.latitude, lng: p.coords.longitude }))
      .catch((err: Error) => {
        setGeoError(err.message);
        setFilters((f) => ({ ...f, near: "" }));
      });
  }, [filters.near, coords]);

  const baseQuery = useMemo(() => {
    const near = filters.near && coords ? { lat: coords.lat, lng: coords.lng, radius_km: filters.near } : {};
    return {
      q,
      activity_type: filters.activity_type,
      wilaya: filters.wilaya,
      only_available: filters.availability === "available" || undefined,
      ...near,
    };
  }, [q, filters, coords]);
  const waitingForLocation = !!filters.near && !coords;

  const result = useAsync(
    JSON.stringify(baseQuery),
    () => api.events({ ...baseQuery, limit: PAGE_SIZE, offset: 0 }),
    !waitingForLocation,
  );
  const events: EventRead[] = result.data?.items ?? [];
  const total = result.data?.total ?? 0;
  const loading = result.loading || loadingMore || waitingForLocation;
  const error = result.error ?? moreError ?? geoError;

  async function loadMore() {
    setLoadingMore(true);
    setMoreError(null);
    try {
      const page = await api.events({ ...baseQuery, limit: PAGE_SIZE, offset: events.length });
      result.update((prev) => ({ ...page, items: [...prev.items, ...page.items] }));
    } catch (err) {
      setMoreError(err instanceof Error ? err.message : "Could not load events");
    } finally {
      setLoadingMore(false);
    }
  }

  return (
    <div className="mx-auto w-full max-w-[1440px] px-5 pb-10 md:px-[167px]">
      <h1 className="mt-6 text-center text-[48px] font-extrabold leading-tight text-mint md:text-[72px]">See Our events</h1>

      <div className="mx-auto mt-6 max-w-[1106px]">
        <SearchFilterBar
          query={query}
          onQueryChange={(v) => {
            setQuery(v);
            setMoreError(null);
          }}
          placeholder="Search events by title, description or place"
          activeFilters={activeFilters}
          onReset={() => setFilters(EMPTY)}
        >
          <FilterSelect
            label="Activity"
            value={filters.activity_type}
            onChange={set("activity_type")}
            options={[
              { value: "", label: "All activities" },
              ...Object.entries(ACTIVITY_LABELS).map(([value, label]) => ({ value, label })),
            ]}
          />
          <FilterSelect
            label="Wilaya"
            value={filters.wilaya}
            onChange={set("wilaya")}
            options={[{ value: "", label: "All wilayas" }, ...wilayas.map((w) => ({ value: w.name, label: w.name }))]}
          />
          <FilterSelect
            label="Spots"
            value={filters.availability}
            onChange={set("availability")}
            options={[
              { value: "", label: "All events" },
              { value: "available", label: "Spots remaining only" },
            ]}
          />
          <FilterSelect
            label="Distance"
            value={filters.near}
            onChange={set("near")}
            options={[
              { value: "", label: "Anywhere" },
              { value: "25", label: "Within 25 km of me" },
              { value: "50", label: "Within 50 km of me" },
              { value: "100", label: "Within 100 km of me" },
            ]}
          />
        </SearchFilterBar>
      </div>

      {error && <p className="mt-6 text-center text-danger">{error}</p>}

      <div className="mt-[34px] grid justify-items-center gap-x-10 gap-y-10 sm:grid-cols-2 xl:grid-cols-3">
        {events.map((e) => (
          <EventCard key={e.id} event={e} />
        ))}
      </div>

      {!loading && !error && events.length === 0 && (
        <p className="mt-10 text-center text-muted">No events match your search.</p>
      )}
      {loading && <p className="mt-10 text-center text-muted">Loading events…</p>}
      {!loading && events.length < total && (
        <div className="mt-10 text-center">
          <button
            type="button"
            onClick={loadMore}
            className="h-11 rounded-[20px] bg-mint px-8 text-base font-semibold text-forest hover:brightness-95"
          >
            Load more
          </button>
        </div>
      )}
    </div>
  );
}
