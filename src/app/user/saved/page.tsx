
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

type SavedListing = {
  id: string;
  created_at: string;
  listing: {
    id: string;
    title: string;
    description: string | null;
    price: number | null;
    listing_type: string;
    condition: string | null;
    city: string | null;
    area: string | null;
    image_urls: string[] | null;
    status: string;
  } | null;
};

export default function SavedPage() {
  const router = useRouter();

  const [savedItems, setSavedItems] = useState<SavedListing[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [removingId, setRemovingId] = useState("");
  const [search, setSearch] = useState("");

  const loadSavedListings = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const supabase = createClient();

      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError || !user) {
        router.replace("/login");
        return;
      }

      const { data, error: queryError } = await supabase
        .from("saved_listings")
        .select(`
          id,
          created_at,
          listing:listings (
            id,
            title,
            description,
            price,
            listing_type,
            condition,
            city,
            area,
            image_urls,
            status
          )
        `)
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

      if (queryError) throw queryError;

      const validItems = (data ?? []) as unknown as SavedListing[];

      setSavedItems(
        validItems.filter(
          (item) => item.listing && item.listing.status === "approved"
        )
      );
    } catch (err) {
      console.error("Saved listings error:", err);
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load saved listings."
      );
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    void loadSavedListings();
  }, [loadSavedListings]);

  async function removeSaved(id: string) {
    const confirmed = window.confirm(
      "Remove this item from your saved listings?"
    );

    if (!confirmed) return;

    setRemovingId(id);
    setError("");

    try {
      const supabase = createClient();

      const { error: deleteError } = await supabase
        .from("saved_listings")
        .delete()
        .eq("id", id);

      if (deleteError) throw deleteError;

      setSavedItems((current) =>
        current.filter((item) => item.id !== id)
      );
    } catch (err) {
      console.error("Remove saved listing error:", err);
      setError(
        err instanceof Error
          ? err.message
          : "Unable to remove saved listing."
      );
    } finally {
      setRemovingId("");
    }
  }

  const filteredItems = savedItems.filter((item) => {
    const listing = item.listing;
    if (!listing) return false;

    const term = search.toLowerCase();

    return (
      listing.title.toLowerCase().includes(term) ||
      (listing.city ?? "").toLowerCase().includes(term) ||
      (listing.area ?? "").toLowerCase().includes(term)
    );
  });

  return (
    <main className="min-h-screen bg-[#F5F7F6] px-4 py-8 text-[#17221D] [color-scheme:light] sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl space-y-7">

        {/* Header */}
        <header className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm font-bold text-emerald-700">
              Your Collection
            </p>

            <h1 className="mt-1 text-3xl font-extrabold">
              Saved Listings
            </h1>

            <p className="mt-2 text-sm text-[#718078]">
              Keep track of items you are interested in.
            </p>
          </div>

          <Link
            href="/user/explore"
            className="rounded-xl bg-[#075C43] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#064B37]"
          >
            Explore Marketplace
          </Link>
        </header>

        {/* Search and count */}
        <section className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm font-semibold text-[#526158]">
              {savedItems.length} saved{" "}
              {savedItems.length === 1 ? "item" : "items"}
            </p>
          </div>

          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search saved items..."
            className="h-11 w-full rounded-xl border border-[#E5EAE7] bg-white px-4 text-sm outline-none transition focus:border-emerald-600 sm:w-72"
          />
        </section>

        {/* Error */}
        {error && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <span>{error}</span>

            <button
              onClick={() => void loadSavedListings()}
              className="font-bold underline"
            >
              Retry
            </button>
          </div>
        )}

        {/* Loading */}
        {loading ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="animate-pulse rounded-2xl border border-[#E5EAE7] bg-white p-4"
              >
                <div className="aspect-[4/3] rounded-xl bg-gray-100" />
                <div className="mt-4 h-4 w-3/4 rounded bg-gray-100" />
                <div className="mt-3 h-4 w-1/2 rounded bg-gray-100" />
              </div>
            ))}
          </div>
        ) : filteredItems.length === 0 ? (
          /* Empty State */
          <div className="rounded-2xl border border-dashed border-[#D8E1DB] bg-white px-6 py-16 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#E8F5EE] text-3xl">
              ♡
            </div>

            <h2 className="mt-5 text-xl font-extrabold">
              {search ? "No matching items" : "Nothing saved yet"}
            </h2>

            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#718078]">
              {search
                ? "Try searching with another item name or location."
                : "When you find something interesting in the marketplace, save it here to revisit it later."}
            </p>

            <Link
              href="/user/explore"
              className="mt-6 inline-flex rounded-xl bg-[#075C43] px-6 py-3 text-sm font-bold text-white hover:bg-[#064B37]"
            >
              Explore Items
            </Link>
          </div>
        ) : (
          /* Saved Listings */
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {filteredItems.map((item) => {
              const listing = item.listing;
              if (!listing) return null;

              return (
                <article
                  key={item.id}
                  className="overflow-hidden rounded-2xl border border-[#E5EAE7] bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-md"
                >
                  <Link href={`/user/listings/${listing.id}`}>
                    <div className="relative aspect-[4/3] bg-[#EDF2EE]">
                      {listing.image_urls?.[0] ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={listing.image_urls[0]}
                          alt={listing.title}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center text-5xl">
                          📦
                        </div>
                      )}

                      <span className="absolute right-3 top-3 rounded-full bg-white px-3 py-1 text-xs font-bold text-emerald-800 shadow-sm">
                        {listing.listing_type === "donation"
                          ? "Donation"
                          : "For Sale"}
                      </span>
                    </div>
                  </Link>

                  <div className="space-y-3 p-4">
                    <div>
                      <Link
                        href={`/user/listings/${listing.id}`}
                        className="line-clamp-1 font-bold text-[#17221D] hover:text-emerald-700"
                      >
                        {listing.title}
                      </Link>

                      <p className="mt-1 line-clamp-2 text-xs leading-5 text-[#718078]">
                        {listing.description || "No description available."}
                      </p>
                    </div>

                    <p className="text-lg font-extrabold text-[#075C43]">
                      {listing.listing_type === "donation"
                        ? "FREE"
                        : `PKR ${Number(
                            listing.price ?? 0
                          ).toLocaleString("en-PK")}`}
                    </p>

                    <div className="flex items-center justify-between gap-2 text-xs text-[#89958E]">
                      <span>
                        {[listing.area, listing.city]
                          .filter(Boolean)
                          .join(", ") || "Location not specified"}
                      </span>

                      <span className="capitalize">
                        {listing.condition?.replaceAll("_", " ") ?? ""}
                      </span>
                    </div>

                    <div className="flex gap-2 border-t border-[#E5EAE7] pt-3">
                      <Link
                        href={`/user/listings/${listing.id}`}
                        className="flex-1 rounded-lg bg-[#075C43] py-2.5 text-center text-xs font-bold text-white hover:bg-[#064B37]"
                      >
                        View Item
                      </Link>

                      <button
                        onClick={() => void removeSaved(item.id)}
                        disabled={removingId === item.id}
                        className="rounded-lg border border-red-200 px-4 py-2.5 text-xs font-bold text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                      >
                        {removingId === item.id ? "Removing..." : "Remove"}
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
}
