
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";

type Listing = {
  id: string;
  title: string;
  description: string | null;
  price: number | null;
  status: string;
  listing_type: string;
  condition: string | null;
  category: string | null;
  city: string | null;
  area: string | null;
  created_at: string;
  user_id: string;
};

type StatusFilter = "all" | "pending" | "approved" | "rejected";
type TypeFilter = "all" | "sale" | "donation";

export default function AdminListingsPage() {
  const [listings, setListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [typeFilter, setTypeFilter] = useState<TypeFilter>("all");
  const [selectedListing, setSelectedListing] = useState<Listing | null>(null);
  const [processingId, setProcessingId] = useState<string | null>(null);

  const supabase = useMemo(() => createClient(), []);

  const loadListings = useCallback(async () => {
    setLoading(true);
    setError(null);

    const { data, error } = await supabase
      .from("listings")
      .select(
        "id,title,description,price,status,listing_type,condition,category,city,area,created_at,user_id"
      )
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Listings error:", error);
      setError(error.message);
      setListings([]);
    } else {
      setListings((data ?? []) as Listing[]);
    }

    setLoading(false);
  }, [supabase]);

  useEffect(() => {
    void loadListings();
  }, [loadListings]);

  const filteredListings = useMemo(() => {
    const query = search.trim().toLowerCase();

    return listings.filter((listing) => {
      const matchesSearch =
        !query ||
        [listing.title, listing.description, listing.category, listing.city]
          .filter(Boolean)
          .some((value) => value!.toLowerCase().includes(query));

      const matchesStatus =
        statusFilter === "all" || listing.status === statusFilter;

      const matchesType =
        typeFilter === "all" ||
        (typeFilter === "sale" &&
          ["sale", "fair_sale"].includes(listing.listing_type)) ||
        (typeFilter === "donation" &&
          ["donation", "direct_donate"].includes(listing.listing_type));

      return matchesSearch && matchesStatus && matchesType;
    });
  }, [listings, search, statusFilter, typeFilter]);

  const stats = [
    { label: "Total Listings", value: listings.length },
    {
      label: "Pending Review",
      value: listings.filter((item) => item.status === "pending").length,
    },
    {
      label: "Approved",
      value: listings.filter((item) => item.status === "approved").length,
    },
    {
      label: "Rejected",
      value: listings.filter((item) => item.status === "rejected").length,
    },
  ];

  async function updateStatus(id: string, status: "approved" | "rejected") {
    const confirmed = window.confirm(
      `Are you sure you want to ${status} this listing?`
    );

    if (!confirmed) return;

    setProcessingId(id);

    const { error } = await supabase
      .from("listings")
      .update({ status })
      .eq("id", id);

    if (error) {
      console.error("Status update error:", error);
      setError(error.message);
    } else {
      setListings((current) =>
        current.map((item) =>
          item.id === id ? { ...item, status } : item
        )
      );

      setSelectedListing((current) =>
        current?.id === id ? { ...current, status } : current
      );
    }

    setProcessingId(null);
  }

  async function deleteListing(id: string) {
    const confirmed = window.confirm(
      "Permanently delete this listing? This action cannot be undone."
    );

    if (!confirmed) return;

    setProcessingId(id);

    const { error } = await supabase
      .from("listings")
      .delete()
      .eq("id", id);

    if (error) {
      console.error("Delete listing error:", error);
      setError(error.message);
    } else {
      setListings((current) => current.filter((item) => item.id !== id));
      setSelectedListing(null);
    }

    setProcessingId(null);
  }

  return (
    <div className="space-y-7">
      {/* Header */}
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm font-semibold text-emerald-700">
            Marketplace Management
          </p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-gray-900">
            Listings Management
          </h1>
          <p className="mt-2 text-sm text-gray-500">
            Review, approve and moderate ReUse marketplace listings.
          </p>
        </div>

        <button
          onClick={() => void loadListings()}
          disabled={loading}
          className="rounded-xl border border-gray-200 bg-white px-5 py-3 text-sm font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-50"
        >
          {loading ? "Refreshing..." : "↻ Refresh Listings"}
        </button>
      </section>

      {/* Stats */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="rounded-2xl border border-[#E5ECE7] bg-white p-5"
          >
            <p className="text-sm text-gray-500">{stat.label}</p>
            <p className="mt-4 text-3xl font-bold text-gray-900">
              {loading ? "…" : stat.value}
            </p>
          </div>
        ))}
      </section>

      {/* Error */}
      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <p className="font-semibold">Listings operation failed</p>
          <p className="mt-1">{error}</p>
        </div>
      )}

      {/* Filters */}
      <section className="rounded-2xl border border-[#E5ECE7] bg-white p-5">
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search listings..."
            className="rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-emerald-600"
          />

          <select
            value={statusFilter}
            onChange={(event) =>
              setStatusFilter(event.target.value as StatusFilter)
            }
            className="rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none"
          >
            <option value="all">All Statuses</option>
            <option value="pending">Pending</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
          </select>

          <select
            value={typeFilter}
            onChange={(event) =>
              setTypeFilter(event.target.value as TypeFilter)
            }
            className="rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none"
          >
            <option value="all">All Listing Types</option>
            <option value="sale">Fair Sale</option>
            <option value="donation">Direct Donate</option>
          </select>
        </div>

        <p className="mt-3 text-xs text-gray-400">
          Showing {filteredListings.length} of {listings.length} listings
        </p>
      </section>

      {/* Listing Table */}
      <section className="overflow-hidden rounded-2xl border border-[#E5ECE7] bg-white">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] text-left">
            <thead className="bg-gray-50">
              <tr className="text-xs uppercase tracking-wide text-gray-500">
                <th className="px-5 py-4">Product</th>
                <th className="px-5 py-4">Type</th>
                <th className="px-5 py-4">Price</th>
                <th className="px-5 py-4">Condition</th>
                <th className="px-5 py-4">Date</th>
                <th className="px-5 py-4">Status</th>
                <th className="px-5 py-4">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr>
                  <td colSpan={7} className="px-5 py-14 text-center text-sm text-gray-400">
                    Loading listings...
                  </td>
                </tr>
              ) : filteredListings.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-5 py-14 text-center">
                    <p className="font-semibold text-gray-700">
                      No listings found
                    </p>
                    <p className="mt-1 text-sm text-gray-400">
                      Try changing your filters or search.
                    </p>
                  </td>
                </tr>
              ) : (
                filteredListings.map((listing) => (
                  <tr key={listing.id} className="transition hover:bg-gray-50">
                    <td className="px-5 py-4">
                      <p className="max-w-56 truncate text-sm font-semibold text-gray-900">
                        {listing.title}
                      </p>
                      <p className="mt-1 text-xs text-gray-400">
                        {listing.category || "Uncategorized"}
                      </p>
                    </td>

                    <td className="px-5 py-4">
                      <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                        {["donation", "direct_donate"].includes(listing.listing_type)
                          ? "Direct Donate"
                          : "Fair Sale"}
                      </span>
                    </td>

                    <td className="px-5 py-4 text-sm font-semibold text-gray-700">
                      {["donation", "direct_donate"].includes(listing.listing_type)
                        ? "Free"
                        : listing.price == null
                          ? "—"
                          : `Rs. ${Number(listing.price).toLocaleString("en-PK")}`}
                    </td>

                    <td className="px-5 py-4 text-sm capitalize text-gray-600">
                      {listing.condition || "—"}
                    </td>

                    <td className="px-5 py-4 text-sm text-gray-500">
                      {new Date(listing.created_at).toLocaleDateString()}
                    </td>

                    <td className="px-5 py-4">
                      <StatusBadge status={listing.status} />
                    </td>

                    <td className="px-5 py-4">
                      <button
                        onClick={() => setSelectedListing(listing)}
                        className="rounded-lg border border-gray-200 px-3 py-2 text-xs font-semibold text-gray-700 hover:border-emerald-500 hover:text-emerald-700"
                      >
                        Manage
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Listing Details Modal */}
      {selectedListing && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={() => setSelectedListing(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-gray-900">
                Listing Details
              </h2>
              <button
                onClick={() => setSelectedListing(null)}
                className="rounded-lg px-3 py-1 text-xl text-gray-400 hover:bg-gray-100"
                aria-label="Close"
              >
                ×
              </button>
            </div>

            <div className="mt-6 space-y-4">
              <Detail label="Title" value={selectedListing.title} />
              <Detail label="Description" value={selectedListing.description} />
              <Detail label="Category" value={selectedListing.category} />
              <Detail label="Listing Type" value={selectedListing.listing_type} />
              <Detail
                label="Price"
                value={
                  selectedListing.price == null
                    ? "Not specified"
                    : `Rs. ${Number(selectedListing.price).toLocaleString("en-PK")}`
                }
              />
              <Detail label="Condition" value={selectedListing.condition} />
              <Detail
                label="Location"
                value={[selectedListing.area, selectedListing.city].filter(Boolean).join(", ")}
              />
              <Detail label="Seller ID" value={selectedListing.user_id} />
              <Detail label="Status" value={selectedListing.status} />
              <Detail
                label="Created"
                value={new Date(selectedListing.created_at).toLocaleString()}
              />
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              {selectedListing.status !== "approved" && (
                <button
                  disabled={processingId === selectedListing.id}
                  onClick={() => void updateStatus(selectedListing.id, "approved")}
                  className="flex-1 rounded-xl bg-emerald-700 px-4 py-3 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-50"
                >
                  {processingId === selectedListing.id ? "Processing..." : "Approve"}
                </button>
              )}

              {selectedListing.status !== "rejected" && (
                <button
                  disabled={processingId === selectedListing.id}
                  onClick={() => void updateStatus(selectedListing.id, "rejected")}
                  className="flex-1 rounded-xl bg-amber-100 px-4 py-3 text-sm font-semibold text-amber-800 hover:bg-amber-200 disabled:opacity-50"
                >
                  Reject
                </button>
              )}

              <button
                disabled={processingId === selectedListing.id}
                onClick={() => void deleteListing(selectedListing.id)}
                className="rounded-xl border border-red-200 px-4 py-3 text-sm font-semibold text-red-600 hover:bg-red-50 disabled:opacity-50"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const normalized = (status || "unknown").toLowerCase();

  const styles: Record<string, string> = {
    pending: "bg-amber-50 text-amber-700",
    approved: "bg-emerald-50 text-emerald-700",
    rejected: "bg-red-50 text-red-700",
    sold: "bg-blue-50 text-blue-700",
  };

  return (
    <span
      className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${
        styles[normalized] || "bg-gray-100 text-gray-600"
      }`}
    >
      {normalized}
    </span>
  );
}

function Detail({
  label,
  value,
}: {
  label: string;
  value: string | null | undefined;
}) {
  return (
    <div className="flex flex-col gap-1 border-b border-gray-100 pb-3 sm:flex-row sm:justify-between">
      <span className="text-sm text-gray-500">{label}</span>
      <span className="break-words text-sm font-semibold capitalize text-gray-800">
        {value || "—"}
      </span>
    </div>
  );
}
