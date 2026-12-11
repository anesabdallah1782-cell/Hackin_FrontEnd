"use client";

import Link from "next/link";
import { useState } from "react";

import { Cell, DataTable } from "@/components/DataTable";
import { FilterSelect, SearchFilterBar } from "@/components/SearchFilterBar";
import { api, mediaUrl } from "@/lib/api";
import { useAsync, useDebounced, useRequireAuth } from "@/lib/hooks";
import type { Suggestion, SuggestionStatus } from "@/lib/types";

const PAGE_SIZE = 20;

function Requests() {
  const [query, setQuery] = useState("");
  const q = useDebounced(query.trim());
  const [status, setStatus] = useState<SuggestionStatus | "">("");
  const [moreError, setMoreError] = useState<string | null>(null);
  const [loadingMore, setLoadingMore] = useState(false);

  const result = useAsync(JSON.stringify({ q, status }), () =>
    api.suggestions({ q, status, limit: PAGE_SIZE, offset: 0 }),
  );
  const items: Suggestion[] = result.data?.items ?? [];
  const total = result.data?.total ?? 0;
  const loading = result.loading || loadingMore;
  const error = result.error ?? moreError;

  async function loadMore() {
    setLoadingMore(true);
    setMoreError(null);
    try {
      const page = await api.suggestions({ q, status, limit: PAGE_SIZE, offset: items.length });
      result.update((prev) => ({ ...page, items: [...prev.items, ...page.items] }));
    } catch (err) {
      setMoreError(err instanceof Error ? err.message : "Could not load the requests");
    } finally {
      setLoadingMore(false);
    }
  }

  return (
    <>
      <div className="mt-8">
        <SearchFilterBar
          query={query}
          onQueryChange={(v) => {
            setQuery(v);
            setMoreError(null);
          }}
          placeholder="Search by location or citizen name"
          activeFilters={status ? 1 : 0}
          onReset={() => setStatus("")}
        >
          <FilterSelect
            label="Status"
            value={status}
            onChange={(v) => {
              setStatus(v as SuggestionStatus | "");
              setMoreError(null);
            }}
            options={[
              { value: "", label: "All requests" },
              { value: "pending", label: "Waiting for a campaign" },
              { value: "addressed", label: "Cleanup organized" },
            ]}
          />
        </SearchFilterBar>
      </div>

      <div className="mt-6">
        {error && <p className="text-center text-danger">{error}</p>}
        {!error && items.length > 0 && (
          <DataTable headers={["Users", "Location suggested", "Images"]}>
            {items.map((s) => (
              <tr key={s.id}>
                <Cell>{s.citizen_name}</Cell>
                <Cell wrap>{s.location}</Cell>
                <Cell last>
                  <div className="flex items-center justify-between gap-4">
                    <a href={mediaUrl(s.image_url)} target="_blank" rel="noreferrer" title="Open the photo">
                      {/* eslint-disable-next-line @next/next/no-img-element -- served by the API */}
                      <img src={mediaUrl(s.image_url)} alt={`Photo of ${s.location}`} className="h-14 w-[43px] object-cover" />
                    </a>
                    {s.status === "pending" ? (
                      <Link
                        href={`/events/new?suggestion=${s.id}&location=${encodeURIComponent(s.location)}`}
                        className="rounded-[20px] bg-mint px-4 py-2 text-sm font-semibold text-forest hover:brightness-95"
                      >
                        Organize a cleanup
                      </Link>
                    ) : s.event_id ? (
                      <Link href={`/events/${s.event_id}`} className="text-sm font-semibold text-forest underline">
                        Cleanup organized
                      </Link>
                    ) : (
                      <span className="text-sm font-semibold text-forest">Cleanup organized</span>
                    )}
                  </div>
                </Cell>
              </tr>
            ))}
          </DataTable>
        )}
        {!loading && !error && items.length === 0 && <p className="text-center text-muted">No requests found.</p>}
        {loading && <p className="mt-6 text-center text-muted">Loading…</p>}
        {!loading && items.length < total && (
          <div className="mt-8 text-center">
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
    </>
  );
}

export default function CitizensRequestsPage() {
  const allowed = useRequireAuth("platform_admin");
  return (
    <div className="mx-auto w-full max-w-[1440px] px-5 pb-[64px] md:px-[223px]">
      <h1 className="mt-[90px] text-center text-[48px] font-extrabold leading-none text-mint md:text-[96px]">
        Citizens&apos; requests
      </h1>
      {allowed ? <Requests /> : <p className="mt-10 text-center text-muted">Loading…</p>}
    </div>
  );
}
