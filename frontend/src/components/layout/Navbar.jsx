import { useState } from "react";
import { CalendarDays, Menu, PlusIcon, Settings2, X } from "lucide-react";
import { Link } from "react-router-dom";

import ThemeSelect from "../theme/ThemeSelect";

const Navbar = () => {
  const [isDrawerOpen, setDrawerOpen] = useState(false);

  const closeDrawer = () => setDrawerOpen(false);

  return (
    <header className="bg-base-300 border-b border-base-content/10">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-5 gap-4">
        <Link to="/" className="text-3xl font-bold text-primary font-mono">
          ThinkBoard
        </Link>
        <div className="flex items-center gap-2">
          <div className="hidden md:flex items-center gap-2">
            <Link to="/categories" className="btn btn-ghost btn-sm">
              Categories
            </Link>
            <Link to="/calendar" className="btn btn-ghost btn-sm gap-2">
              <CalendarDays className="size-4" />
              Calendar
            </Link>
            <Link to="/settings" className="btn btn-ghost btn-sm gap-2">
              <Settings2 className="size-4" />
              Settings
            </Link>
            <ThemeSelect />
            <Link to="/create" className="btn btn-primary">
              <PlusIcon className="size-5" />
              <span className="hidden sm:inline">New Todo</span>
            </Link>
          </div>
          <button
            type="button"
            className="btn btn-ghost btn-square md:hidden"
            aria-label="Open menu"
            onClick={() => setDrawerOpen(true)}
          >
            <Menu className="size-5" />
          </button>
        </div>
      </div>

      {/* Mobile drawer */}
      <div
        className={`fixed inset-0 z-40 transition-opacity ${
          isDrawerOpen
            ? "pointer-events-auto opacity-100"
            : "pointer-events-none opacity-0"
        }`}
      >
        <div className="absolute inset-0 bg-black/40" onClick={closeDrawer} />
        <aside
          className={`absolute right-0 top-0 h-full w-72 max-w-full bg-base-100 shadow-xl border-l border-base-content/10 transform transition-transform duration-300 ${
            isDrawerOpen ? "translate-x-0" : "translate-x-full"
          }`}
        >
          <div className="flex items-center justify-between px-4 py-4 border-b border-base-content/10">
            <span className="text-lg font-semibold">Quick actions</span>
            <button
              type="button"
              className="btn btn-ghost btn-square"
              aria-label="Close menu"
              onClick={closeDrawer}
            >
              <X className="size-5" />
            </button>
          </div>
          <div className="flex flex-col gap-3 p-4">
            <Link
              to="/categories"
              className="btn btn-ghost justify-start"
              onClick={closeDrawer}
            >
              <Menu className="size-4" />
              Categories
            </Link>
            <Link
              to="/calendar"
              className="btn btn-ghost justify-start gap-2"
              onClick={closeDrawer}
            >
              <CalendarDays className="size-4" />
              Calendar
            </Link>
            <Link
              to="/settings"
              className="btn btn-ghost justify-start gap-2"
              onClick={closeDrawer}
            >
              <Settings2 className="size-4" />
              Settings
            </Link>
            <div className="rounded-box border border-base-content/10">
              <ThemeSelect />
            </div>
            <Link
              to="/create"
              className="btn btn-primary gap-2 mt-4"
              onClick={closeDrawer}
            >
              <PlusIcon className="size-5" />
              New Todo
            </Link>
          </div>
        </aside>
      </div>
    </header>
  );
};

export default Navbar;
