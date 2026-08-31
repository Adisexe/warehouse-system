import type { ReactNode } from "react";

type TableCellProps = {
  label: string;
  children: ReactNode;
  className?: string;
};

export function TableCell({ label, children, className = "" }: TableCellProps) {
  return (
    <td
      className={`flex items-start justify-between gap-3 px-3.5 py-1.5 md:table-cell md:px-3.5 md:py-3 ${className}`}
    >
      <span className="w-24 shrink-0 text-[0.78rem] font-medium uppercase tracking-wide text-muted md:hidden">
        {label}
      </span>
      <div className="min-w-0 text-right [overflow-wrap:anywhere] md:text-left">
        {children}
      </div>
    </td>
  );
}
