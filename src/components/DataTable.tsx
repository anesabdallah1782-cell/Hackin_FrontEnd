/** Table style shared by the "Leader Board" and "Citizens' suggestions" mockups. */
export function DataTable({ headers, children }: { headers: string[]; children: React.ReactNode }) {
  return (
    <div className="overflow-x-auto rounded-[23px] border border-black">
      <table className="w-full min-w-[560px] border-collapse text-left">
        <thead>
          <tr className="bg-table-head text-base font-semibold text-white">
            {headers.map((h, i) => (
              <th key={h} className={`h-[53px] px-3 ${i < headers.length - 1 ? "w-px whitespace-nowrap border-r border-black/40" : ""}`}>
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="bg-table-row">{children}</tbody>
      </table>
    </div>
  );
}

export function Cell({ children, last = false, wrap = false }: { children: React.ReactNode; last?: boolean; wrap?: boolean }) {
  return (
    <td
      className={`h-[77px] border-t border-black px-3 text-base font-semibold text-black ${last ? "" : "border-r border-r-black/40"} ${
        wrap ? "min-w-[180px] max-w-[320px] break-words" : last ? "" : "whitespace-nowrap"
      }`}
    >
      {children}
    </td>
  );
}
