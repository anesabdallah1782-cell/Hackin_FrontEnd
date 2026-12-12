"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";

import { Cell, DataTable } from "@/components/DataTable";
import { FilterSelect, SearchFilterBar } from "@/components/SearchFilterBar";
import { api } from "@/lib/api";
import { formatDateTime, formatLocation } from "@/lib/format";
import { useAsync, useRequireAuth } from "@/lib/hooks";
import type { EventRead, RegistrationStatus } from "@/lib/types";

const RECENT_DAYS = 30; // completed events stay in the list this long
const MAX_EVENTS = 100; // per status, the API's maximum page size

const matches = (query: string, ...fields: (string | null)[]) =>
  fields.some((f) => f?.toLowerCase().includes(query.trim().toLowerCase()));

const citizens = (n: number) => `${n} ${n === 1 ? "citizen" : "citizens"}`;

/** Ongoing and recently completed events, newest first: the backend refuses check-in before an event starts. */
async function startedEvents(): Promise<EventRead[]> {
  const since = new Date(Date.now() - RECENT_DAYS * 24 * 60 * 60 * 1000).toISOString();
  const [ongoing, completed] = await Promise.all([
    api.events({ status: "ongoing", limit: MAX_EVENTS }),
    api.events({ status: "completed", date_from: since, limit: MAX_EVENTS }),
  ]);
  return [...ongoing.items, ...completed.items].sort((a, b) => b.start_at.localeCompare(a.start_at));
}

/** Step 1: choose the event. */
function EventPicker() {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("");
  const { data, error, loading } = useAsync("started-events", startedEvents);
  const events = (data ?? []).filter((e) => (!status || e.status === status) && matches(query, e.title, formatLocation(e)));

  return (
    <>
      <div className="mt-8">
        <SearchFilterBar
          query={query}
          onQueryChange={setQuery}
          placeholder="Search by event or location"
          activeFilters={status ? 1 : 0}
          onReset={() => setStatus("")}
        >
          <FilterSelect
            label="Status"
            value={status}
            onChange={setStatus}
            options={[
              { value: "", label: "All started events" },
              { value: "ongoing", label: "Ongoing" },
              { value: "completed", label: "Completed" },
            ]}
          />
        </SearchFilterBar>
      </div>

      <div className="mt-6">
        {error && <p className="text-center text-danger">{error}</p>}
        {loading && <p className="text-center text-muted">Loading…</p>}
        {data && events.length === 0 && (
          <p className="text-center text-muted">
            {data.length ? "No events match your search." : `No event has started in the last ${RECENT_DAYS} days.`}
          </p>
        )}
        {events.length > 0 && (
          <DataTable headers={["Events", "Presence", "Date and time", "Registered"]}>
            {events.map((e) => (
              <tr key={e.id}>
                <Cell wrap>{e.title}</Cell>
                <Cell>
                  <Link
                    href={`/check-in?event=${e.id}`}
                    aria-label={`Check in: ${e.title}`}
                    className="rounded-[20px] bg-mint px-4 py-2 text-sm font-semibold text-forest hover:brightness-95"
                  >
                    Check in
                  </Link>
                </Cell>
                <Cell>{formatDateTime(e.start_at)}</Cell>
                <Cell last>{e.registered_count}</Cell>
              </tr>
            ))}
          </DataTable>
        )}
      </div>
    </>
  );
}

/** Step 2: tick the citizens who are present, then confirm them together. */
function Attendance({ eventId }: { eventId: string }) {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<RegistrationStatus | "">("");
  const [selected, setSelected] = useState<ReadonlySet<string>>(new Set());
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const result = useAsync(eventId, async () => {
    const [event, attendees] = await Promise.all([api.event(eventId), api.attendees(eventId)]);
    return { event, attendees: attendees.items };
  });

  if (result.error) return <p className="mt-10 text-center text-danger">{result.error}</p>;
  if (!result.data) return <p className="mt-10 text-center text-muted">Loading…</p>;

  const { event, attendees } = result.data;
  const open = event.status === "ongoing" || event.status === "completed";
  const confirmed = attendees.filter((a) => a.status === "attended_verified").length;
  const rows = attendees.filter((a) => (!status || a.status === status) && matches(query, a.full_name, a.phone, a.email));

  function toggle(userId: string) {
    setMessage(null);
    setSelected((prev) => {
      const next = new Set(prev);
      if (!next.delete(userId)) next.add(userId);
      return next;
    });
  }

  async function confirm() {
    setBusy(true);
    setMessage(null);
    setActionError(null);
    try {
      const res = await api.verifyAttendance(eventId, [...selected]);
      const present = new Set([...res.verified, ...res.already_verified]);
      const skipped = new Set(res.skipped.map((s) => s.user_id)); // cancelled since the list was loaded
      result.update((prev) => ({
        ...prev,
        attendees: prev.attendees
          .filter((a) => !skipped.has(a.user_id))
          .map((a) => (present.has(a.user_id) ? { ...a, status: "attended_verified" } : a)),
      }));
      setSelected(new Set());
      if (res.verified.length)
        setMessage(`Presence confirmed for ${citizens(res.verified.length)}: +${res.points_per_attendee} green points each`);
      else if (res.already_verified.length) setMessage("Presence was already confirmed. No extra points were given.");
      if (skipped.size) setActionError(`${citizens(skipped.size)} not confirmed: registration cancelled`);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : "Could not confirm the presence");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <div className="mt-8 rounded-[20px] bg-card p-5 text-base text-ink shadow-[0_0_14px_rgba(0,0,0,0.12)]">
        <Link href="/check-in" className="text-sm font-medium text-forest underline">
          Choose another event
        </Link>
        <h2 className="mt-2 text-lg font-bold">{event.title}</h2>
        <p>{formatLocation(event)}</p>
        <p>{formatDateTime(event.start_at)}</p>
        <p className="mt-2 font-semibold text-forest">
          {confirmed} of {attendees.length} present · {event.points_reward} green points each
        </p>
      </div>

      <div className="mt-6">
        <SearchFilterBar
          query={query}
          onQueryChange={setQuery}
          placeholder="Search by name, phone or email"
          activeFilters={status ? 1 : 0}
          onReset={() => setStatus("")}
        >
          <FilterSelect
            label="Presence"
            value={status}
            onChange={(v) => setStatus(v as RegistrationStatus | "")}
            options={[
              { value: "", label: "All citizens" },
              { value: "registered", label: "Not confirmed yet" },
              { value: "attended_verified", label: "Presence confirmed" },
              { value: "no_show", label: "Absent" },
            ]}
          />
        </SearchFilterBar>
      </div>

      {!open && (
        <p className="mt-6 text-center text-danger">
          {event.status === "cancelled" ? "This event was cancelled." : "Check-in opens when the event starts."}
        </p>
      )}

      <div className="mt-6">
        {rows.length === 0 && (
          <p className="text-center text-muted">
            {attendees.length ? "No citizens match your search." : "No citizens registered for this event."}
          </p>
        )}
        {rows.length > 0 && (
          <DataTable headers={["Users", "Presence", "Phone number"]}>
            {rows.map((a) => (
              <tr key={a.user_id}>
                <Cell wrap>{a.full_name}</Cell>
                <Cell>
                  {a.status === "attended_verified" ? (
                    <span className="text-sm text-forest">Confirmed ✓</span>
                  ) : (
                    <label className="inline-flex cursor-pointer items-center gap-2 rounded-[20px] bg-mint px-4 py-2 text-sm text-forest hover:brightness-95 has-disabled:cursor-not-allowed has-disabled:opacity-60">
                      <input
                        type="checkbox"
                        checked={selected.has(a.user_id)}
                        disabled={busy || !open}
                        onChange={() => toggle(a.user_id)}
                        aria-label={`${a.full_name} is present`}
                        className="size-4 accent-forest"
                      />
                      Present
                    </label>
                  )}
                  {a.status === "no_show" && <span className="ml-3 text-sm text-danger">Absent</span>}
                </Cell>
                <Cell last>{a.phone ?? "—"}</Cell>
              </tr>
            ))}
          </DataTable>
        )}
      </div>

      <div role="status" className="mt-6 text-center font-semibold text-forest">
        {message}
      </div>
      {actionError && <p className="mt-2 text-center text-danger">{actionError}</p>}

      {selected.size > 0 && (
        <div className="sticky bottom-0 mt-4 rounded-t-[26px] bg-white text-center">
          <button
            type="button"
            onClick={confirm}
            disabled={busy}
            className="min-h-[60px] w-full rounded-[26px] border border-black bg-mint px-5 text-xl text-black transition hover:brightness-95 disabled:cursor-not-allowed disabled:bg-sage"
          >
            {busy ? "Confirming…" : `Confirm presence of ${citizens(selected.size)}`}
          </button>
          <p className="px-3 py-1 text-sm text-placeholder">Points are given right away. This cannot be undone.</p>
        </div>
      )}
    </>
  );
}

function CheckIn() {
  const eventId = useSearchParams().get("event");
  return eventId ? <Attendance key={eventId} eventId={eventId} /> : <EventPicker />;
}

export default function CheckInPage() {
  const allowed = useRequireAuth("platform_admin");
  const loading = <p className="mt-10 text-center text-muted">Loading…</p>;
  return (
    <div className="mx-auto w-full max-w-[1440px] px-5 pb-[64px] md:px-[223px]">
      <h1 className="mt-[90px] text-center text-[48px] font-extrabold leading-none text-mint md:text-[96px]">Check-in</h1>
      {allowed ? (
        <Suspense fallback={loading}>
          <CheckIn />
        </Suspense>
      ) : (
        loading
      )}
    </div>
  );
}
