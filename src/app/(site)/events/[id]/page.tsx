import { Suspense } from "react";

import { EventDetails } from "./EventDetails";

export default function EventDetailsPage() {
  return (
    <Suspense fallback={<p className="py-20 text-center text-muted">Loading event…</p>}>
      <EventDetails />
    </Suspense>
  );
}
