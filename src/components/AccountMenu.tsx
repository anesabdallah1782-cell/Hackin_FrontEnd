"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";

import { useAuth } from "@/lib/auth";
import type { User } from "@/lib/types";

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="mt-3">
      <p className="text-[13px] font-light leading-tight text-black">{label}</p>
      <p className="break-all text-base font-medium leading-snug text-black">{value}</p>
    </div>
  );
}

/** Dropdown under the Account button ("Account menu" / "Admin Account menu" mockups). */
export function AccountMenu({ user, onClose }: { user: User; onClose: () => void }) {
  const { logout } = useAuth();
  const router = useRouter();
  const isAdmin = user.role === "platform_admin";

  return (
    <div className="absolute right-0 top-[137px] w-[295px] rounded-l-[20px] bg-brand px-5 pb-6 pt-5 shadow-lg">
      <p className="text-2xl font-bold text-black">{user.full_name}</p>
      <Row label="Email" value={user.email} />
      <Row label="Phone number" value={user.phone ?? "—"} />
      <Row label="Password" value="••••••••" />
      <Row label="Green Points Balance" value={`${user.total_points} Gp`} />

      {isAdmin && (
        <div className="mt-4 flex flex-col items-start gap-3">
          <Link
            href="/events/new"
            onClick={onClose}
            className="rounded-[20px] bg-mint px-5 py-2.5 text-base font-semibold text-forest hover:brightness-95"
          >
            Launch an Event
          </Link>
          <Link
            href="/suggestions"
            onClick={onClose}
            className="rounded-[20px] bg-mint px-5 py-2.5 text-base font-semibold text-forest hover:brightness-95"
          >
            Citizens requests
          </Link>
          <Link
            href="/check-in"
            onClick={onClose}
            className="rounded-[20px] bg-mint px-5 py-2.5 text-base font-semibold text-forest hover:brightness-95"
          >
            Check-in
          </Link>
        </div>
      )}

      <button
        type="button"
        onClick={() => {
          logout();
          onClose();
          router.push("/");
        }}
        className="mt-4 rounded-full border border-danger px-2.5 py-1 text-sm text-danger hover:bg-danger/10"
      >
        Log Out
      </button>
    </div>
  );
}
