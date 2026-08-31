import type { Product } from "../types";
import { formatQty, isLowStock } from "../utils/format";

type ProductCardProps = {
  product: Product;
};

export function ProductCard({ product }: ProductCardProps) {
  const low = isLowStock(product.quantity, product.minQuantity);

  return (
    <article className="flex flex-col justify-between gap-4 rounded-lg border border-line bg-page p-3 md:flex-row">
      <div>
        <p className="mb-1 font-bold">{product.name}</p>
        <p className="font-mono text-[0.92em] text-muted">{product.barcode}</p>
        <p className="text-muted">Location: {product.location || "none"}</p>
      </div>
      <div className="md:text-right">
        <p
          className={`text-[1.8rem] leading-tight font-bold ${low ? "text-warn" : ""}`}
        >
          {formatQty(product.quantity)}
        </p>
        <p className="text-muted">in stock</p>
        {low && (
          <span className="mt-1 inline-flex rounded-full bg-warn-soft px-2 py-0.5 text-xs font-bold text-warn">
            Low stock
          </span>
        )}
      </div>
    </article>
  );
}
