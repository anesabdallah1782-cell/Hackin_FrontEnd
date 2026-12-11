import type { ActivityType, EventRead } from "./types";

const TZ = "Africa/Algiers"; // UTC+1 all year (no daylight saving)

/** "04/02/2027 at 16:00", in Algeria time, as in the mockups. */
export function formatDateTime(iso: string): string {
  const d = new Date(iso);
  const date = d.toLocaleDateString("en-GB", { timeZone: TZ, day: "2-digit", month: "2-digit", year: "numeric" });
  const time = d.toLocaleTimeString("en-GB", { timeZone: TZ, hour: "2-digit", minute: "2-digit", hour12: false });
  return `${date} at ${time}`;
}

/** "Esi, Oued Smar, Algiers, Algeria" */
export function formatLocation(e: Pick<EventRead, "address" | "commune" | "wilaya">): string {
  return [e.address, e.commune, e.wilaya, "Algeria"].filter(Boolean).join(", ");
}

export const ACTIVITY_LABELS: Record<ActivityType, string> = {
  tree_planting: "Tree planting",
  cleanup: "Cleanup",
};

/** Value of an <input type="datetime-local"> (Algeria time) -> ISO string with the +01:00 offset. */
export function algeriaLocalToIso(value: string): string {
  return `${value.length === 16 ? `${value}:00` : value}+01:00`;
}
