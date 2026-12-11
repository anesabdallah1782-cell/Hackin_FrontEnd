"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";

import { api } from "@/lib/api";
import { ACTIVITY_LABELS, algeriaLocalToIso } from "@/lib/format";
import { useRequireAuth, useWilayas } from "@/lib/hooks";
import type { ActivityType } from "@/lib/types";

const field =
  "h-11 w-full rounded-[20px] bg-mint px-5 text-base text-black placeholder:text-placeholder focus:outline-none focus:ring-2 focus:ring-forest/40";

/** A datetime-local input that shows its placeholder (like the mockup) until focused. */
function DateTimeInput({ value, onChange, placeholder }: { value: string; onChange: (v: string) => void; placeholder: string }) {
  const [focused, setFocused] = useState(false);
  return (
    <input
      type={focused || value ? "datetime-local" : "text"}
      required
      placeholder={placeholder}
      aria-label={placeholder}
      value={value}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      onChange={(e) => onChange(e.target.value)}
      className={`${field} ${value ? "" : "text-placeholder"}`}
    />
  );
}

function LaunchEventForm() {
  const router = useRouter();
  const params = useSearchParams();
  const suggestionId = params.get("suggestion");
  const wilayas = useWilayas();

  const [form, setForm] = useState({
    title: suggestionId ? "Cleanup campaign" : "",
    start: "",
    end: "",
    address: params.get("location") ?? "",
    description: "",
    activity_type: (suggestionId ? "cleanup" : "") as ActivityType | "",
    wilaya: "",
    commune: "",
    latitude: "",
    longitude: "",
    max_participants: "",
    points_reward: "",
  });
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [locating, setLocating] = useState(false);

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  function useMyLocation() {
    if (!navigator.geolocation) {
      setError("Location is not available in this browser");
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (p) => {
        setForm((f) => ({ ...f, latitude: p.coords.latitude.toFixed(6), longitude: p.coords.longitude.toFixed(6) }));
        setLocating(false);
      },
      () => {
        setError("Location permission denied: enter the coordinates manually");
        setLocating(false);
      },
    );
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (form.end <= form.start) {
      setError("The end date must be after the start date");
      return;
    }
    setBusy(true);
    try {
      const event = await api.createEvent({
        title: form.title.trim(),
        description: form.description.trim(),
        activity_type: form.activity_type as ActivityType,
        wilaya: form.wilaya,
        commune: form.commune.trim() || null,
        address: form.address.trim() || null,
        latitude: Number(form.latitude),
        longitude: Number(form.longitude),
        start_at: algeriaLocalToIso(form.start),
        end_at: algeriaLocalToIso(form.end),
        max_participants: Number(form.max_participants),
        points_reward: Number(form.points_reward),
      });
      if (suggestionId) {
        await api.addressSuggestion(suggestionId, event.id);
        router.push("/suggestions");
      } else {
        router.push(`/events/${event.id}`);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not create the event");
      setBusy(false);
    }
  }

  return (
    <form
      onSubmit={submit}
      className="w-full max-w-[1092px] rounded-[40px] bg-brand px-5 pb-6 pt-7 shadow-[0_11px_11px_rgba(0,0,0,0.16)] md:px-[30px]"
    >
      <h1 className="text-center text-[32px] font-bold text-[#252525]">Launch an event</h1>
      {suggestionId && (
        <p className="mt-1 text-center text-sm text-forest">Cleanup campaign for a citizen&apos;s suggestion</p>
      )}

      <div className="mt-[50px] flex flex-col gap-[37px]">
        <input required minLength={3} maxLength={200} placeholder="Title" value={form.title} onChange={set("title")} className={field} />
        <div className="grid gap-[37px] md:grid-cols-2 md:gap-5">
          <DateTimeInput placeholder="Date and Time" value={form.start} onChange={(v) => setForm((f) => ({ ...f, start: v }))} />
          <DateTimeInput placeholder="End date and time" value={form.end} onChange={(v) => setForm((f) => ({ ...f, end: v }))} />
        </div>
        <input maxLength={300} placeholder="Location" value={form.address} onChange={set("address")} className={field} />
        <textarea
          maxLength={5000}
          rows={1}
          placeholder="Description"
          value={form.description}
          onChange={set("description")}
          className={`${field} field-sizing-content min-h-11 resize-none py-2.5`}
        />

        <div className="grid gap-[37px] md:grid-cols-3 md:gap-5">
          <select required value={form.activity_type} onChange={set("activity_type")} className={`${field} ${form.activity_type ? "" : "text-placeholder"}`}>
            <option value="" disabled>
              Activity type
            </option>
            {Object.entries(ACTIVITY_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
          <select required value={form.wilaya} onChange={set("wilaya")} className={`${field} ${form.wilaya ? "" : "text-placeholder"}`}>
            <option value="" disabled>
              Wilaya
            </option>
            {wilayas.map((w) => (
              <option key={w.code} value={w.name}>
                {String(w.code).padStart(2, "0")} - {w.name}
              </option>
            ))}
          </select>
          <input maxLength={100} placeholder="Commune" value={form.commune} onChange={set("commune")} className={field} />
        </div>

        <div className="grid items-center gap-[37px] md:grid-cols-[1fr_1fr_auto] md:gap-5">
          <input type="number" required step="any" min={-90} max={90} placeholder="Latitude" value={form.latitude} onChange={set("latitude")} className={field} />
          <input type="number" required step="any" min={-180} max={180} placeholder="Longitude" value={form.longitude} onChange={set("longitude")} className={field} />
          <button
            type="button"
            onClick={useMyLocation}
            disabled={locating}
            className="h-11 rounded-[20px] border border-black bg-mint px-5 text-base text-black hover:brightness-95 disabled:opacity-60"
          >
            {locating ? "Locating…" : "Use my location"}
          </button>
        </div>

        <div className="grid gap-[37px] md:grid-cols-2 md:gap-5">
          <input type="number" required min={1} max={10000} placeholder="Max participants" value={form.max_participants} onChange={set("max_participants")} className={field} />
          <input type="number" required min={0} max={10000} placeholder="Green points reward" value={form.points_reward} onChange={set("points_reward")} className={field} />
        </div>

        <button
          type="submit"
          disabled={busy}
          className="h-[60px] w-full rounded-[26px] border border-black bg-mint text-xl text-black transition hover:brightness-95 disabled:opacity-60"
        >
          {busy ? "Launching…" : "Launch"}
        </button>
      </div>
      {error && <p className="mt-4 text-center font-semibold text-[#ff0004]">{error}</p>}
    </form>
  );
}

export default function LaunchEventPage() {
  const allowed = useRequireAuth("platform_admin");
  return (
    <div className="flex flex-1 justify-center px-5 py-[113px]">
      {allowed ? (
        <Suspense>
          <LaunchEventForm />
        </Suspense>
      ) : (
        <p className="text-muted">Loading…</p>
      )}
    </div>
  );
}
