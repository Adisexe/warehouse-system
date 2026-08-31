import { Link, NavLink, Outlet } from "react-router-dom";
import { useWarehouse } from "../context/WarehouseContext";
import { emptyClass } from "../ui";
import { ToastStack } from "./ToastStack";

const links = [
  { to: "/", label: "Products", end: true },
  { to: "/receive", label: "Receive", end: false },
  { to: "/issue", label: "Issue", end: false },
  { to: "/history", label: "History", end: false },
];

export function Layout() {
  const { ready } = useWarehouse();

  return (
    <div className="flex min-h-svh flex-col">
      <header className="sticky top-0 z-20 flex min-h-16 items-center justify-between gap-4 bg-navy px-5 py-2.5 text-white shadow-[0_1px_0_rgb(0_0_0_/_0.18)]">
        <Link to="/" className="flex items-center gap-2.5 text-white no-underline">
          <span
            className="grid size-8 place-items-center rounded-lg bg-[#f0c14b] text-navy"
            aria-hidden="true"
          >
            <svg viewBox="0 0 24 24" width="18" height="18">
              <path
                d="M4 9.5 12 5l8 4.5v9L12 23l-8-4.5v-9Z"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinejoin="round"
              />
              <path
                d="M12 5v18M4 9.5l8 4.5 8-4.5"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinejoin="round"
              />
            </svg>
          </span>
          <div>
            <p className="leading-tight font-bold">Warehouse</p>
            <p className="text-[0.78rem] text-white/75">Stock control</p>
          </div>
        </Link>
        <nav className="hidden gap-1.5 md:flex" aria-label="Main">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.end}
              className={({ isActive }) =>
                `rounded-lg px-3 py-2 text-[#d7e4f0] no-underline transition ${
                  isActive ? "bg-white/12 text-white" : "hover:bg-white/12 hover:text-white"
                }`
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>
      </header>

      <main className="mx-auto w-[min(960px,calc(100%-1.5rem))] flex-1 py-6 pb-6 md:w-[min(960px,calc(100%-2rem))] md:pb-10">
        {ready ? (
          <Outlet />
        ) : (
          <p className={`${emptyClass} border-solid`} aria-busy="true">
            Loading stock...
          </p>
        )}
      </main>

      <nav
        className="sticky bottom-0 grid grid-cols-4 border-t border-line bg-white p-1.5 pb-[max(6px,env(safe-area-inset-bottom))] md:hidden"
        aria-label="Main"
      >
        {links.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            end={link.end}
            className={({ isActive }) =>
              `rounded-lg px-0.5 py-2 text-center text-[0.78rem] font-semibold no-underline ${
                isActive ? "bg-info-soft text-navy" : "text-muted"
              }`
            }
          >
            {link.label}
          </NavLink>
        ))}
      </nav>

      <ToastStack />
    </div>
  );
}
