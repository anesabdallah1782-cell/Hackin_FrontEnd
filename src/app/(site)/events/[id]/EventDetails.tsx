"use client";

import Image from "next/image";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";

import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { ACTIVITY_LABELS, formatDateTime, formatLocation } from "@/lib/format";
import { useAsync } from "@/lib/hooks";

const buttonClass =
  "h-[60px] min-w-[221px] rounded-[26px] border border-black bg-mint px-8 text-xl text-black transition hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-60";

export function EventDetails() {
  const { id } = useParams<{ id: string }>();
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [actionError, setActionError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  // Fetched once the session is known, so my_registration_status is included.
  const result = useAsync(`${id}:${user?.id ?? "anonymous"}`, () => api.event(id), !authLoading);
  const event = result.data;
  const error = result.error;

  async function act(action: "register" | "cancel") {
    if (!user) {
      router.push(`/login?next=${encodeURIComponent(`/events/${id}`)}`);
      return;
    }
    setBusy(true);
    setActionError(null);
    try {
      if (action === "register") await api.registerForEvent(id);
      else await api.cancelRegistration(id);
      const fresh = await api.event(id);
      result.update(() => fresh);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setBusy(false);
    }
  }

  if (error) return <p className="py-20 text-center text-danger">{error === "Event not found" ? error : `Could not load the event: ${error}`}</p>;
  if (!event) return <p className="py-20 text-center text-muted">Loading event…</p>;

  const registered = event.my_registration_status === "registered";
  const verified = event.my_registration_status === "attended_verified";
  const open = event.status === "upcoming";
  const isAdmin = user?.role === "platform_admin";

  let action: React.ReactNode = null;
  if (isAdmin) action = null;
  else if (verified) action = <p className="text-xl font-semibold text-forest">Attendance verified: +{event.points_reward} green points</p>;
  else if (registered && open)
    action = (
      <button type="button" disabled={busy} onClick={() => act("cancel")} className={buttonClass}>
        {busy ? "Cancelling…" : "Cancel registration"}
      </button>
    );
  else if (registered) action = <p className="text-xl font-semibold text-forest">You are registered</p>;
  else if (!open) action = <p className="text-xl text-muted">Registration is closed ({event.status})</p>;
  else
    action = (
      <button type="button" disabled={busy || event.is_full} onClick={() => act("register")} className={buttonClass}>
        {event.is_full ? "Event full" : busy ? "Registering…" : "Register Now"}
      </button>
    );

  return (
    <div className="mx-auto w-full max-w-[1440px] px-5 pb-[100px] pt-[62px] md:px-[153px]">
      <Image
        src="/images/event.jpg"
        alt=""
        width={1134}
        height={672}
        priority
        className="h-[260px] w-full rounded-[24px] object-cover sm:h-[420px] lg:h-[672px]"
      />

      <div className="mt-[86px] space-y-3 px-0 text-xl leading-8 text-black md:px-5">
        <h1 className="text-xl font-bold">{event.title}</h1>
        <p>
          <span className="font-bold">Description:</span>
          {event.description || "—"}
        </p>
        <p>
          <span className="font-bold">Location:</span>
          {formatLocation(event)}
        </p>
        <p>
          <span className="font-bold">Date and Time: </span>
          {formatDateTime(event.start_at)}
        </p>
        <p className="sr-only">
          {ACTIVITY_LABELS[event.activity_type]}, {event.points_reward} green points
        </p>
        <div className="pt-2">{action}</div>
        {actionError && <p className="text-base text-danger">{actionError}</p>}
      </div>
    </div>
  );
}
