"use client";

import Link from "next/link";
import { Tag, User } from "lucide-react";
import { CATEGORIES } from "@/lib/types";

const categories = CATEGORIES.filter((item) => item !== "All");

type SidebarProps = {
  /** Currently selected category (highlighted). */
  activeCategory?: string | null;
  /**
   * When provided, categories act as filter buttons (home page).
   * When omitted, they link back to the home page with ?category=...
   */
  onSelectCategory?: (category: string | null) => void;
};

const navItem =
  "flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm text-gray-700 transition hover:bg-gray-100";

export default function Sidebar({
  activeCategory = null,
  onSelectCategory,
}: SidebarProps) {
  return (
    <aside className="hidden h-full w-56 shrink-0 lg:block">
      <nav className="h-full overflow-y-auto rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
        <h2 className="px-1 text-lg font-semibold text-gray-900">
          Create new listing
        </h2>

        <div className="mt-3 space-y-0.5">
          <Link href="/create" className={navItem}>
            <Tag size={16} className="text-gray-500" />
            Choose listing type
          </Link>
          <button type="button" className={navItem}>
            <Tag size={16} className="text-gray-500" />
            Your listings
          </button>
          <button type="button" className={navItem}>
            <User size={16} className="text-gray-500" />
            Seller help
          </button>
        </div>

        <h2 className="mt-6 px-1 text-lg font-semibold text-gray-900">
          Categories
        </h2>

        <div className="mt-3 space-y-0.5">
          {categories.map((item) => {
            const isActive = activeCategory === item;
            const className = `block w-full rounded-lg px-3 py-2 text-left text-sm transition ${
              isActive
                ? "bg-blue-100 font-medium text-blue-900"
                : "text-gray-600 hover:bg-gray-100"
            }`;

            if (onSelectCategory) {
              return (
                <button
                  key={item}
                  type="button"
                  onClick={() => onSelectCategory(isActive ? null : item)}
                  className={className}
                >
                  {item}
                </button>
              );
            }

            return (
              <Link
                key={item}
                href={`/?category=${encodeURIComponent(item)}`}
                className={className}
              >
                {item}
              </Link>
            );
          })}
        </div>
      </nav>
    </aside>
  );
}