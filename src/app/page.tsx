"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import type { FormEvent } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Loader2, Plus, Search, Store } from "lucide-react";

import { supabase } from "@/lib/supabase";
import { Listing, CATEGORIES } from "@/lib/types";
import ListingCard from "@/components/ListingCard";
import Sidebar from "@/components/Sidebar";

const categories = CATEGORIES.filter((item) => item !== "All");

function HomeContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const category = searchParams.get("category");

  const [listings, setListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");

  // Fetch listings from Supabase
  useEffect(() => {
    async function fetchListings() {
      setLoading(true);
      setError("");

      const { data, error: fetchError } = await supabase
        .from("listings")
        .select("*")
        .order("created_at", { ascending: false });

      if (fetchError) {
        setError(fetchError.message);
        setListings([]);
      } else {
        setListings((data ?? []) as Listing[]);
      }

      setLoading(false);
    }

    fetchListings();
  }, []);

  function selectCategory(next: string | null) {
    router.replace(
      next ? `/?category=${encodeURIComponent(next)}` : "/",
      { scroll: false }
    );
  }

  function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSearch(searchInput);
  }

  const filteredListings = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    return listings.filter((listing) => {
      const matchesCategory = !category || listing.category === category;

      const matchesSearch =
        keyword === "" ||
        listing.title.toLowerCase().includes(keyword) ||
        (listing.description ?? "").toLowerCase().includes(keyword);

      return matchesCategory && matchesSearch;
    });
  }, [listings, category, search]);

  return (
    <div className="mx-auto flex h-full w-full max-w-6xl gap-8 px-3 py-4 sm:px-6 sm:py-6">
      <Sidebar activeCategory={category} onSelectCategory={selectCategory} />

      <section className="flex min-h-0 min-w-0 flex-1 flex-col">
        {/* Fixed top part: title, search, mobile controls */}
        <div className="shrink-0">
          <h1 className="text-xl font-bold tracking-tight text-gray-900 sm:text-2xl">
            {category ?? "Today's picks"}
          </h1>

          <form onSubmit={handleSearch} className="mt-3 flex gap-2">
            <div className="relative min-w-0 flex-1">
              <Search
                size={16}
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
              />
              <input
                type="text"
                value={searchInput}
                onChange={(event) => {
                  setSearchInput(event.target.value);
                  if (event.target.value === "") setSearch("");
                }}
                placeholder="Search listings..."
                className="w-full rounded-lg border border-gray-200 bg-white py-2.5 pl-10 pr-3 text-base outline-none transition placeholder:text-gray-400 focus:border-blue-400 focus:ring-4 focus:ring-blue-50 sm:text-sm"
              />
            </div>

            <button
              type="submit"
              className="shrink-0 rounded-lg bg-gray-900 px-4 text-sm font-semibold text-white transition hover:bg-black"
            >
              Search
            </button>
          </form>

          {/* Mobile: create button + category chips (sidebar is hidden) */}
          <div className="mt-3 space-y-2 lg:hidden">
            <Link
              href="/create"
              className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white"
            >
              <Plus size={16} />
              Create new listing
            </Link>

            <div className="-mx-3 flex gap-2 overflow-x-auto px-3 pb-1 sm:-mx-6 sm:px-6">
              {categories.map((item) => {
                const isActive = category === item;

                return (
                  <button
                    key={item}
                    type="button"
                    onClick={() => selectCategory(isActive ? null : item)}
                    className={`shrink-0 rounded-full px-3.5 py-1.5 text-sm transition ${
                      isActive
                        ? "bg-blue-100 font-medium text-blue-900"
                        : "border border-gray-200 bg-white text-gray-600"
                    }`}
                  >
                    {item}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Only this area scrolls */}
        <div className="-mx-1 mt-4 min-h-0 flex-1 overflow-y-auto px-1 pb-2">
          {loading ? (
            <div className="flex min-h-64 flex-col items-center justify-center gap-3 text-gray-500">
              <Loader2 size={28} className="animate-spin text-blue-600" />
              <p className="text-sm">Loading listings...</p>
            </div>
          ) : error ? (
            <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-center">
              <p className="font-semibold text-red-700">
                Couldn&apos;t load listings
              </p>
              <p className="mt-2 text-sm text-red-600">{error}</p>
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="mt-4 rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700"
              >
                Try again
              </button>
            </div>
          ) : filteredListings.length === 0 ? (
            <div className="rounded-xl border border-dashed border-gray-300 bg-white px-4 py-16 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-gray-100">
                <Store size={26} className="text-gray-400" />
              </div>
              <h3 className="mt-4 text-base font-semibold text-gray-800">
                No listings found
              </h3>
              <p className="mx-auto mt-1 max-w-sm text-sm text-gray-500">
                {search
                  ? `Nothing matches "${search}". Try a different keyword.`
                  : "Nothing is listed here yet. Be the first to sell something."}
              </p>
              <Link
                href="/create/item"
                className="mt-5 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
              >
                <Plus size={16} />
                Create listing
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 xl:grid-cols-4">
              {filteredListings.map((listing) => (
                <ListingCard key={listing.id} listing={listing} />
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

export default function HomePage() {
  return (
    <Suspense fallback={null}>
      <HomeContent />
    </Suspense>
  );
}