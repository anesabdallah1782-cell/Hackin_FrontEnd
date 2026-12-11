"use client";

import { useEffect, useState } from "react";

import { EventCard } from "@/components/EventCard";
import { api } from "@/lib/api";
import type { EventRead } from "@/lib/types";

/** Horizontal strip of upcoming events (home page). */
export function HomeEvents() {
  const [events, setEvents] = useState<EventRead[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api
      .events({ limit: 12 })
      .then((page) => setEvents(page.items))
      .catch((err) => setError(err instanceof Error ? err.message : "Could not load events"));
  }, []);

  if (error) return <p className="mt-11 px-5 text-center text-danger md:px-[169px] md:text-left">{error}</p>;
  if (!events) return <p className="mt-11 px-5 text-muted md:px-[169px]">Loading events…</p>;
  if (!events.length) return <p className="mt-11 px-5 text-muted md:px-[169px]">No upcoming events yet.</p>;

  return (
    <div className="no-scrollbar mt-11 flex gap-[61px] overflow-x-auto px-5 py-4 md:pl-[169px]">
      {events.map((e) => (
        <EventCard key={e.id} event={e} />
      ))}
    </div>
  );
}
