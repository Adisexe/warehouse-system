import { useMemo, useState } from "react";
import { TableCell } from "../components/TableCell";
import { useWarehouse } from "../context/WarehouseContext";
import { cardClass, emptyClass, inputClass, kicker } from "../ui";
import { formatQty, isLowStock } from "../utils/format";

export function ProductsPage() {
  const { products } = useWarehouse();
  const [query, setQuery] = useState("");
  const [lowOnly, setLowOnly] = useState(false);

  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase();

    return products
      .filter((product) => {
        const low = isLowStock(product.quantity, product.minQuantity);
        if (lowOnly && !low) {
          return false;
        }
        if (!needle) {
          return true;
        }
        return (
          product.name.toLowerCase().includes(needle) ||
          product.barcode.toLowerCase().includes(needle) ||
          product.location.toLowerCase().includes(needle)
        );
      })
      .slice()
      .sort((a, b) => a.name.localeCompare(b.name, "en"));
  }, [products, query, lowOnly]);

  const lowCount = products.filter((product) =>
    isLowStock(product.quantity, product.minQuantity),
  ).length;
  const totalUnits = products.reduce((sum, product) => sum + product.quantity, 0);

  return (
    <section className="grid gap-4">
      <div>
        <p className={kicker}>Inventory</p>
        <h1 className="mb-1 text-[1.6rem] font-semibold tracking-tight">Products</h1>
        <p className="text-muted">Browse stock, locations, and low-stock alerts.</p>
      </div>

      <div className="grid grid-cols-3 gap-2.5">
        <div className={`${cardClass} px-3.5 py-3`}>
          <span className="block text-[1.35rem] leading-tight font-bold">
            {formatQty(products.length)}
          </span>
          <span className="text-[0.82rem] text-muted">Products</span>
        </div>
        <div className={`${cardClass} px-3.5 py-3`}>
          <span className="block text-[1.35rem] leading-tight font-bold">
            {formatQty(totalUnits)}
          </span>
          <span className="text-[0.82rem] text-muted">Units on hand</span>
        </div>
        <div className={`${cardClass} px-3.5 py-3`}>
          <span
            className={`block text-[1.35rem] leading-tight font-bold ${
              lowCount > 0 ? "text-warn" : ""
            }`}
          >
            {formatQty(lowCount)}
          </span>
          <span className="text-[0.82rem] text-muted">Low stock</span>
        </div>
      </div>

      <div className="flex flex-col gap-2.5 md:flex-row md:items-center">
        <input
          className={`${inputClass} md:flex-1`}
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search by name, code, or location"
          aria-label="Search products"
        />
        <label className="flex items-center gap-2 whitespace-nowrap text-muted">
          <input
            type="checkbox"
            checked={lowOnly}
            onChange={(event) => setLowOnly(event.target.checked)}
          />
          Low stock only
        </label>
      </div>

      {visible.length === 0 ? (
        <p className={emptyClass}>
          {products.length === 0
            ? "No products yet. Receive an item to add one."
            : "No products match these filters."}
        </p>
      ) : (
        <div className={`${cardClass} min-w-0 overflow-auto`}>
          <table className="block w-full text-[0.95rem] md:table">
            <thead className="hidden md:table-header-group">
              <tr className="bg-[#f7f9fb] text-left text-[0.78rem] tracking-wide text-muted uppercase">
                <th className="px-3.5 py-3 font-semibold">Product</th>
                <th className="px-3.5 py-3 font-semibold">Code</th>
                <th className="px-3.5 py-3 font-semibold">Location</th>
                <th className="px-3.5 py-3 font-semibold">Stock</th>
                <th className="px-3.5 py-3 font-semibold">Min.</th>
              </tr>
            </thead>
            <tbody className="block md:table-row-group">
              {visible.map((product) => {
                const low = isLowStock(product.quantity, product.minQuantity);
                return (
                  <tr
                    key={product.id}
                    className={`block border-b border-line last:border-b-0 md:table-row md:hover:bg-[#f7f9fb] ${
                      low ? "bg-[#fffdf8]" : ""
                    }`}
                  >
                    <TableCell label="Product">
                      <strong>{product.name}</strong>
                    </TableCell>
                    <TableCell label="Code">
                      <span className="font-mono text-[0.92em]">{product.barcode}</span>
                    </TableCell>
                  <TableCell label="Location">{product.location || "-"}</TableCell>
                    <TableCell label="Stock">
                      <span className={low ? "font-bold text-warn" : ""}>
                        {formatQty(product.quantity)}
                      </span>
                      {low && (
                        <span className="ml-2 inline-flex rounded-full bg-warn-soft px-2 py-0.5 text-xs font-bold text-warn">
                          Low
                        </span>
                      )}
                    </TableCell>
                    <TableCell label="Min.">{formatQty(product.minQuantity)}</TableCell>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
