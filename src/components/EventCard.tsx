"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { api, ApiError } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { formatDateTime, formatLocation } from "@/lib/format";
import type { EventRead } from "@/lib/types";

type CardState = "idle" | "busy" | "registered" | "error";

/** Event card from the "Events page" / "Home page" mockups. */
export function EventCard({ event }: { event: EventRead }) {
  const { user } = useAuth();
  const router = useRouter();
  const [state, setState] = useState<CardState>("idle");
  const [message, setMessage] = useState<string | null>(null);
  const href = `/events/${event.id}`;

  async function register() {
    if (!user) {
      router.push(`/login?next=${encodeURIComponent(href)}`);
      return;
    }
    if (user.role !== "citizen") {
      router.push(href);
      return;
    }
    setState("busy");
    setMessage(null);
    try {
      await api.registerForEvent(event.id);
      setState("registered");
    } catch (err) {
      if (err instanceof ApiError && err.code === "already_registered") {
        setState("registered");
        return;
      }
      setState("error");
      setMessage(err instanceof Error ? err.message : "Registration failed");
    }
  }

  const disabled = state === "busy" || state === "registered" || (event.is_full && state !== "error");
  const label =
    state === "registered"
      ? "Registered ✓"
      : state === "busy"
        ? "Registering…"
        : event.is_full
          ? "Event full"
          : user?.role === "platform_admin"
            ? "View details"
            : "Register Now";

  return (
    <article className="flex w-[342px] max-w-full shrink-0 flex-col overflow-hidden rounded-[38px] bg-card shadow-[0_0_14px_rgba(0,0,0,0.15)]">
      <Link href={href} className="block">
        <Image src="/images/event.jpg" alt="" width={342} height={262} className="h-[262px] w-full object-cover" />
      </Link>
      <div className="flex flex-1 flex-col px-[18px] pb-[18px] pt-6">
        <Link href={href} className="text-lg font-bold text-ink hover:underline">
          {event.title}
        </Link>
        <p className="mt-4 text-xs text-muted">Location</p>
        <p className="text-base text-ink">{formatLocation(event)}</p>
        <p className="mt-3 text-xs text-muted">Date and time</p>
        <p className="text-base text-ink">{formatDateTime(event.start_at)}</p>
        {message && <p className="mt-2 text-sm text-danger">{message}</p>}
        <div className="mt-auto pt-5">
          <button
            type="button"
            onClick={register}
            disabled={disabled}
            className="h-11 w-full rounded-[20px] bg-lime text-base text-white transition hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-70"
          >
            {label}
          </button>
        </div>
      </div>
    </article>
  );
}
