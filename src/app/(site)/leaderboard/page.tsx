"use client";

import { useEffect, useState } from "react";

import { Cell, DataTable } from "@/components/DataTable";
import { api } from "@/lib/api";
import type { LeaderboardEntry } from "@/lib/types";

export default function LeaderboardPage() {
  const [rows, setRows] = useState<LeaderboardEntry[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api
      .leaderboard({ limit: 50 })
      .then((res) => setRows(res.items))
      .catch((err) => setError(err instanceof Error ? err.message : "Could not load the leaderboard"));
  }, []);

  return (
    <div className="mx-auto w-full max-w-[1440px] px-5 pb-[127px] md:px-[223px]">
      <h1 className="mt-[140px] text-center text-[56px] font-extrabold leading-none text-mint md:text-[96px]">Leader Board</h1>

      <div className="mt-[47px]">
        {error && <p className="text-center text-danger">{error}</p>}
        {!error && !rows && <p className="text-center text-muted">Loading…</p>}
        {rows && rows.length === 0 && <p className="text-center text-muted">No green points have been awarded yet.</p>}
        {rows && rows.length > 0 && (
          <DataTable headers={["Users", "Rank", "Green Points"]}>
            {rows.map((r) => (
              <tr key={r.user_id}>
                <Cell>{r.full_name}</Cell>
                <Cell>#{r.rank}</Cell>
                <Cell last>{r.points}</Cell>
              </tr>
            ))}
          </DataTable>
        )}
      </div>
    </div>
  );
}
