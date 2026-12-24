
"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

type Listing = {
  id: string;
  title: string;
  description: string | null;
  price: number | null;
  condition: string | null;
  listing_type: string;
  city: string | null;
  area: string | null;
  image_urls: string[] | null;
  category: string | null;
  created_at: string;
};

type FilterOptions = {
  categories: string[];
  areas: string[];
};

const CONDITIONS = [
  { label: "Any Condition", value: "all" },
  { label: "New", value: "new" },
  { label: "Like New", value: "like_new" },
  { label: "Good", value: "good" },
  { label: "Fair", value: "fair" },
];

const TYPES = [
  { label: "All Items", value: "all" },
  { label: "Fair Sale", value: "sale" },
  { label: "Direct Donation", value: "donation" },
];

const PAGE_SIZE = 60;

function formatPrice(price: number | null) {
  if (price === null) return "Price not set";

  return `PKR ${Number(price).toLocaleString("en-PK")}`;
}

function getListingImage(item: Listing) {
  return item.image_urls?.[0] || null;
}

export default function ExplorePage() {
  const [listings, setListings] = useState<Listing[]>([]);
  const [options, setOptions] = useState<FilterOptions>({
    categories: [],
    areas: [],
  });

  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");

  const [type, setType] = useState("all");
  const [category, setCategory] = useState("all");
  const [condition, setCondition] = useState("all");
  const [area, setArea] = useState("all");
  const [maxPrice, setMaxPrice] = useState("");

  const [loading, setLoading] = useState(true);
  const [filtersLoading, setFiltersLoading] = useState(true);
  const [error, setError] = useState("");

  const requestId = useRef(0);

  // Search debounce
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search.trim());
    }, 400);

    return () => clearTimeout(timer);
  }, [search]);

  // Load category and area options
  useEffect(() => {
    let active = true;

    async function loadOptions() {
      setFiltersLoading(true);

      try {
        const supabase = createClient();

        const { data, error } = await supabase
          .from("listings")
          .select("category, area")
          .eq("status", "approved")
          .limit(1000);

        if (error) throw error;

        if (!active) return;

        const rows = data ?? [];

        setOptions({
          categories: [
            ...new Set(
              rows
                .map((row) => row.category)
                .filter((value): value is string => Boolean(value))
            ),
          ].sort(),

          areas: [
            ...new Set(
              rows
                .map((row) => row.area)
                .filter((value): value is string => Boolean(value))
            ),
          ].sort(),
        });
      } catch (err) {
        console.error("Explore filter options error:", err);
      } finally {
        if (active) setFiltersLoading(false);
      }
    }

    void loadOptions();

    return () => {
      active = false;
    };
  }, []);

  // Fetch marketplace listings
  const fetchListings = useCallback(async () => {
    const currentRequest = ++requestId.current;

    setLoading(true);
    setError("");

    try {
      const supabase = createClient();

      let query = supabase
        .from("listings")
        .select(
          "id,title,description,price,condition,listing_type,city,area,image_urls,category,created_at"
        )
        .eq("status", "approved")
        .order("created_at", { ascending: false })
        .limit(PAGE_SIZE);

      if (type !== "all") {
        query = query.eq("listing_type", type);
      }

      if (category !== "all") {
        query = query.eq("category", category);
      }

      if (condition !== "all") {
        query = query.eq("condition", condition);
      }

      if (area !== "all") {
        query = query.eq("area", area);
      }

      if (maxPrice.trim()) {
        const price = Number(maxPrice);

        if (!Number.isFinite(price) || price < 0) {
          setListings([]);
          setError("Please enter a valid maximum price.");
          setLoading(false);
          return;
        }

        query = query.lte("price", price);
      }

      if (debouncedSearch) {
        const safeSearch = debouncedSearch.replace(/[,%()]/g, " ").trim();

        if (safeSearch) {
          query = query.ilike("title", `%${safeSearch}%`);
        }
      }

      const { data, error: queryError } = await query;

      if (currentRequest !== requestId.current) return;

      if (queryError) {
        console.error("Explore Supabase Error:", queryError);
        setListings([]);
        setError(queryError.message);
        return;
      }

      setListings((data ?? []) as Listing[]);
    } catch (err) {
      if (currentRequest !== requestId.current) return;

      console.error("Explore request failed:", err);

      setListings([]);
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong while loading listings."
      );
    } finally {
      if (currentRequest === requestId.current) {
        setLoading(false);
      }
    }
  }, [
    type,
    category,
    condition,
    area,
    maxPrice,
    debouncedSearch,
  ]);

  useEffect(() => {
    void fetchListings();
  }, [fetchListings]);

  function clearFilters() {
    setSearch("");
    setType("all");
    setCategory("all");
    setCondition("all");
    setArea("all");
    setMaxPrice("");
  }

  const hasFilters =
    search.trim() !== "" ||
    type !== "all" ||
    category !== "all" ||
    condition !== "all" ||
    area !== "all" ||
    maxPrice !== "";

  return (
    <main className="min-h-screen w-full bg-[#F5F7F6] px-4 py-8 text-[#17221D] [color-scheme:light] sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl space-y-7">

        {/* PAGE HEADER */}
        <header>
          <p className="text-sm font-bold text-emerald-700">
            Discover ReUse
          </p>

          <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-[#17221D]">
            Explore Marketplace
          </h1>

          <p className="mt-2 text-sm text-[#718078]">
            Find useful pre-loved items at fair prices or discover free donations.
          </p>
        </header>

        {/* SEARCH AND FILTERS */}
        <section className="rounded-2xl border border-[#E5EAE7] bg-white p-5 shadow-sm sm:p-6">

          <label
            htmlFor="explore-search"
            className="mb-2 block text-sm font-bold text-[#17221D]"
          >
            Search items
          </label>

          <input
            id="explore-search"
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search furniture, electronics, clothes..."
            className="h-12 w-full rounded-xl border border-[#E0E8E2] bg-[#F8FAF9] px-4 text-sm text-[#17221D] placeholder:text-[#89958E] outline-none transition focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
          />

          {/* TYPE FILTERS */}
          <div className="mt-5 flex flex-wrap gap-2">
            {TYPES.map((item) => (
              <button
                key={item.value}
                type="button"
                onClick={() => setType(item.value)}
                className={`rounded-full px-5 py-2.5 text-sm font-bold transition ${
                  type === item.value
                    ? "bg-[#075C43] text-white"
                    : "bg-[#F0F4F1] text-[#526158] hover:bg-[#E4ECE7]"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          {/* SELECT FILTERS */}
          <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">

            <select
              value={category}
              onChange={(event) => setCategory(event.target.value)}
              aria-label="Filter by category"
              className="h-12 w-full rounded-xl border border-[#E0E8E2] bg-white px-3 text-sm text-[#17221D] outline-none focus:border-emerald-600"
            >
              <option value="all">All Categories</option>
              {options.categories.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>

            <select
              value={condition}
              onChange={(event) => setCondition(event.target.value)}
              aria-label="Filter by condition"
              className="h-12 w-full rounded-xl border border-[#E0E8E2] bg-white px-3 text-sm text-[#17221D] outline-none focus:border-emerald-600"
            >
              {CONDITIONS.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.label}
                </option>
              ))}
            </select>

            <select
              value={area}
              onChange={(event) => setArea(event.target.value)}
              aria-label="Filter by area"
              className="h-12 w-full rounded-xl border border-[#E0E8E2] bg-white px-3 text-sm text-[#17221D] outline-none focus:border-emerald-600"
            >
              <option value="all">All Areas</option>
              {options.areas.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>

            <input
              type="number"
              min="0"
              value={maxPrice}
              onChange={(event) => setMaxPrice(event.target.value)}
              placeholder="Maximum price (PKR)"
              aria-label="Maximum price"
              className="h-12 w-full rounded-xl border border-[#E0E8E2] bg-white px-3 text-sm text-[#17221D] placeholder:text-[#89958E] outline-none focus:border-emerald-600"
            />
          </div>

          <div className="mt-5 flex items-center justify-between">
            <p className="text-xs text-[#89958E]">
              {filtersLoading
                ? "Preparing filters..."
                : `${options.categories.length} categories available`}
            </p>

            <button
              type="button"
              onClick={clearFilters}
              disabled={!hasFilters}
              className="text-sm font-bold text-red-500 transition hover:text-red-700 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Clear filters
            </button>
          </div>
        </section>

        {/* LISTING HEADER */}
        <section>
          <div className="mb-5 flex items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-extrabold text-[#17221D]">
                Available Items
              </h2>

              <p className="mt-1 text-xs text-[#89958E]">
                Discover items shared by the community.
              </p>
            </div>

            <span className="rounded-full bg-white px-3 py-2 text-xs font-bold text-[#526158] shadow-sm">
              {loading ? "Loading..." : `${listings.length} results`}
            </span>
          </div>

          {/* ERROR STATE */}
          {error && (
            <div className="rounded-2xl border border-red-200 bg-red-50 p-5">
              <p className="font-bold text-red-700">
                Unable to load marketplace listings.
              </p>

              <p className="mt-2 break-words text-sm text-red-600">
                {error}
              </p>

              <button
                type="button"
                onClick={() => void fetchListings()}
                className="mt-4 rounded-lg bg-red-600 px-4 py-2 text-sm font-bold text-white hover:bg-red-700"
              >
                Try Again
              </button>
            </div>
          )}

          {/* LOADING STATE */}
          {loading && !error && (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {[1, 2, 3, 4, 5, 6].map((item) => (
                <div
                  key={item}
                  className="overflow-hidden rounded-2xl border border-[#E5EAE7] bg-white"
                >
                  <div className="aspect-[4/3] animate-pulse bg-[#E9EFEB]" />

                  <div className="space-y-3 p-4">
                    <div className="h-3 w-1/3 animate-pulse rounded bg-[#E9EFEB]" />
                    <div className="h-5 w-3/4 animate-pulse rounded bg-[#E9EFEB]" />
                    <div className="h-4 w-full animate-pulse rounded bg-[#E9EFEB]" />
                    <div className="h-5 w-1/2 animate-pulse rounded bg-[#E9EFEB]" />
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* EMPTY STATE */}
          {!loading && !error && listings.length === 0 && (
            <div className="rounded-2xl border border-dashed border-[#D8E1DB] bg-white px-5 py-16 text-center">
              <div className="text-5xl">🔍</div>

              <h3 className="mt-4 text-lg font-bold text-[#17221D]">
                No items found
              </h3>

              <p className="mx-auto mt-2 max-w-sm text-sm text-[#718078]">
                We could not find any listings matching your search.
                Try changing your filters.
              </p>

              <button
                type="button"
                onClick={clearFilters}
                className="mt-6 rounded-xl bg-[#075C43] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#064B37]"
              >
                Clear all filters
              </button>
            </div>
          )}

          {/* LISTING GRID */}
          {!loading && !error && listings.length > 0 && (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">

              {listings.map((item) => {
                const isDonation = item.listing_type === "donation";
                const image = getListingImage(item);

                return (
                  <article
                    key={item.id}
                    className="group overflow-hidden rounded-2xl border border-[#E5EAE7] bg-white shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-lg"
                  >
                    <Link
                      href={`/user/listings/${item.id}`}
                      className="block"
                    >
                      <div className="relative aspect-[4/3] overflow-hidden bg-[#EDF2EE]">

                        {image ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={image}
                            alt={item.title}
                            loading="lazy"
                            className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                          />
                        ) : (
                          <div className="flex h-full items-center justify-center text-6xl">
                            📦
                          </div>
                        )}

                        <span
                          className={`absolute left-3 top-3 rounded-full px-3 py-1.5 text-xs font-bold shadow-sm ${
                            isDonation
                              ? "bg-emerald-700 text-white"
                              : "bg-white text-[#075C43]"
                          }`}
                        >
                          {isDonation ? "Free Donation" : "Fair Sale"}
                        </span>
                      </div>
                    </Link>

                    <div className="p-4">

                      {item.category && (
                        <p className="text-[11px] font-extrabold uppercase tracking-wider text-emerald-700">
                          {item.category}
                        </p>
                      )}

                      <Link href={`/user/listings/${item.id}`}>
                        <h3 className="mt-1 line-clamp-1 text-base font-extrabold text-[#17221D] transition hover:text-emerald-700">
                          {item.title}
                        </h3>
                      </Link>

                      <p className="mt-2 line-clamp-2 min-h-10 text-sm leading-5 text-[#718078]">
                        {item.description || "No description provided."}
                      </p>

                      <div className="mt-4 border-t border-[#EDF1EE] pt-4">
                        <div className="flex items-center justify-between gap-3">
                          <div>
                            <p className="text-lg font-extrabold text-[#075C43]">
                              {isDonation ? "FREE" : formatPrice(item.price)}
                            </p>

                            <p className="mt-1 text-xs text-[#89958E]">
                              {[item.area, item.city]
                                .filter(Boolean)
                                .join(", ") || "Location not specified"}
                            </p>
                          </div>

                          <Link
                            href={`/user/listings/${item.id}`}
                            className="rounded-xl bg-[#075C43] px-4 py-2.5 text-xs font-bold text-white transition hover:bg-[#064B37]"
                          >
                            View Item
                          </Link>
                        </div>

                        {item.condition && (
                          <p className="mt-3 text-xs text-[#89958E]">
                            Condition:{" "}
                            <span className="font-semibold capitalize text-[#526158]">
                              {item.condition.replaceAll("_", " ")}
                            </span>
                          </p>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        {/* CREATE LISTING CTA */}
        <section className="rounded-2xl bg-[#073B2B] p-6 text-white sm:flex sm:items-center sm:justify-between sm:gap-6">
          <div>
            <h2 className="text-lg font-extrabold">
              Have something you no longer need?
            </h2>

            <p className="mt-1 text-sm text-emerald-100">
              Give it a second life. Sell it fairly or donate it directly.
            </p>
          </div>

          <Link
            href="/user/listings/create"
            className="mt-4 inline-flex shrink-0 rounded-xl bg-white px-5 py-3 text-sm font-bold text-[#075C43] transition hover:bg-emerald-50 sm:mt-0"
          >
            Create Listing
          </Link>
        </section>

      </div>
    </main>
  );
}
