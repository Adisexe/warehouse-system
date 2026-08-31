import { useMemo, useState } from "react";
import { TableCell } from "../components/TableCell";
import { useWarehouse } from "../context/WarehouseContext";
import { btnBase, cardClass, emptyClass, inputClass, kicker } from "../ui";
import { formatDateTime, formatQty } from "../utils/format";

type Filter = "all" | "in" | "out";

export function HistoryPage() {
  const { movements } = useWarehouse();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("all");

  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase();

    return movements.filter((movement) => {
      if (filter !== "all" && movement.type !== filter) {
        return false;
      }
      if (!needle) {
        return true;
      }
      return (
        movement.productName.toLowerCase().includes(needle) ||
        movement.barcode.toLowerCase().includes(needle) ||
        movement.note.toLowerCase().includes(needle)
      );
    });
  }, [movements, query, filter]);

  return (
    <section className="grid gap-4">
      <div>
        <p className={kicker}>Movements</p>
        <h1 className="mb-1 text-[1.6rem] font-semibold tracking-tight">History</h1>
        <p className="text-muted">
          {movements.length === 0
            ? "Receive or issue an item to see it here."
            : movements.length === 1
              ? "1 recorded operation"
              : `${movements.length} recorded operations`}
        </p>
      </div>

      <div className="flex flex-col gap-2.5 md:flex-row md:items-center">
        <input
          className={`${inputClass} md:flex-1`}
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search by product, code, or note"
          aria-label="Search history"
        />
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Movement type filter">
          {(
            [
              ["all", "All"],
              ["in", "Receipts"],
              ["out", "Issues"],
            ] as const
          ).map(([value, label]) => (
            <button
              key={value}
              type="button"
              className={`${btnBase} ${
                filter === value
                  ? "bg-navy text-white"
                  : "bg-[#e8edf2] text-ink hover:bg-slate-100"
              }`}
              onClick={() => setFilter(value)}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {visible.length === 0 ? (
        <p className={emptyClass}>
          {movements.length === 0
            ? "No movements yet."
            : "No movements match these filters."}
        </p>
      ) : (
        <div className={`${cardClass} min-w-0 overflow-auto`}>
          <table className="block w-full text-[0.95rem] md:table">
            <thead className="hidden md:table-header-group">
              <tr className="bg-[#f7f9fb] text-left text-[0.78rem] tracking-wide text-muted uppercase">
                <th className="px-3.5 py-3 font-semibold">Date</th>
                <th className="px-3.5 py-3 font-semibold">Type</th>
                <th className="px-3.5 py-3 font-semibold">Product</th>
                <th className="px-3.5 py-3 font-semibold">Code</th>
                <th className="px-3.5 py-3 font-semibold">Qty</th>
                <th className="px-3.5 py-3 font-semibold">Stock after</th>
                <th className="px-3.5 py-3 font-semibold">Note</th>
              </tr>
            </thead>
            <tbody className="block md:table-row-group">
              {visible.map((movement) => (
                <tr
                  key={movement.id}
                  className="block border-b border-line last:border-b-0 md:table-row md:hover:bg-[#f7f9fb]"
                >
                  <TableCell label="Date">{formatDateTime(movement.createdAt)}</TableCell>
                  <TableCell label="Type">
                    <span
                      className={`inline-flex rounded-full px-2 py-0.5 text-xs font-bold ${
                        movement.type === "in"
                          ? "bg-in-soft text-in"
                          : "bg-out-soft text-out"
                      }`}
                    >
                      {movement.type === "in" ? "Receive" : "Issue"}
                    </span>
                  </TableCell>
                  <TableCell label="Product">
                    <strong>{movement.productName}</strong>
                  </TableCell>
                  <TableCell label="Code">
                    <span className="font-mono text-[0.92em]">{movement.barcode}</span>
                  </TableCell>
                  <TableCell label="Qty">
                    {movement.type === "in" ? "+" : "−"}
                    {formatQty(movement.quantity)}
                  </TableCell>
                  <TableCell label="Stock after">
                    {formatQty(movement.stockAfter)}
                  </TableCell>
                  <TableCell label="Note">{movement.note || "-"}</TableCell>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
