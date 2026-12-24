
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";

type Ad = {
  id: string;
  listing_id: string | null;
  user_id: string | null;
  title: string;
  description: string | null;
  budget: number;
  placement: string;
  status: string;
  start_date: string | null;
  end_date: string | null;
  created_at: string;
};

type Filter = "all" | "pending" | "active" | "paused" | "rejected" | "expired";

const statusStyles: Record<string, string> = {
  pending: "bg-amber-50 text-amber-700",
  active: "bg-emerald-50 text-emerald-700",
  paused: "bg-blue-50 text-blue-700",
  rejected: "bg-red-50 text-red-700",
  expired: "bg-gray-100 text-gray-600",
};

export default function AdminAdsPage() {
  const [ads, setAds] = useState<Ad[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [selected, setSelected] = useState<Ad | null>(null);
  const [processing, setProcessing] = useState(false);

  const supabase = useMemo(() => createClient(), []);

  const loadAds = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const { data, error } = await supabase
        .from("sponsored_ads")
        .select(
          "id,listing_id,user_id,title,description,budget,placement,status,start_date,end_date,created_at"
        )
        .order("created_at", { ascending: false });

      if (error) throw error;

      setAds((data ?? []) as Ad[]);
    } catch (err) {
      console.error("Sponsored ads loading error:", err);
      setError(
        err instanceof Error ? err.message : "Could not load sponsored ads."
      );
    } finally {
      setLoading(false);
    }
  }, [supabase]);

  useEffect(() => {
    void loadAds();
  }, [loadAds]);

  const filteredAds = useMemo(() => {
    const query = search.trim().toLowerCase();

    return ads.filter((ad) => {
      const matchesFilter = filter === "all" || ad.status === filter;

      const matchesSearch =
        !query ||
        [
          ad.title,
          ad.description,
          ad.placement,
          ad.id,
          ad.status,
        ]
          .filter(Boolean)
          .some((value) => value!.toLowerCase().includes(query));

      return matchesFilter && matchesSearch;
    });
  }, [ads, search, filter]);

  const stats = [
    { label: "Total Ads", value: ads.length },
    { label: "Pending", value: ads.filter((a) => a.status === "pending").length },
    { label: "Active", value: ads.filter((a) => a.status === "active").length },
    { label: "Paused", value: ads.filter((a) => a.status === "paused").length },
    { label: "Rejected", value: ads.filter((a) => a.status === "rejected").length },
    { label: "Expired", value: ads.filter((a) => a.status === "expired").length },
  ];

  async function updateAd(ad: Ad, status: Filter) {
    if (status === "all") return;

    if (
      !window.confirm(
        `Change "${ad.title}" status to ${status.replaceAll("_", " ")}?`
      )
    ) {
      return;
    }

    setProcessing(true);
    setError("");

    try {
      const { data, error } = await supabase
        .from("sponsored_ads")
        .update({ status })
        .eq("id", ad.id)
        .select(
          "id,listing_id,user_id,title,description,budget,placement,status,start_date,end_date,created_at"
        )
        .single();

      if (error) throw error;

      const updated = data as Ad;

      setAds((current) =>
        current.map((item) => item.id === updated.id ? updated : item)
      );

      setSelected(updated);
    } catch (err) {
      console.error("Ad update error:", err);
      setError(
        err instanceof Error ? err.message : "Could not update advertisement."
      );
    } finally {
      setProcessing(false);
    }
  }

  function openAd(ad: Ad) {
    setSelected(ad);
    setError("");
  }

  return (
    <div className="space-y-7">
      {/* Header */}
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm font-semibold text-emerald-700">
            Marketing & Revenue
          </p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-gray-900">
            Sponsored Ads
          </h1>
          <p className="mt-2 text-sm text-gray-500">
            Review and manage paid promotional campaigns on ReUse.
          </p>
        </div>

        <button
          onClick={() => void loadAds()}
          disabled={loading}
          className="rounded-xl border border-gray-200 bg-white px-5 py-3 text-sm font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-50"
        >
          {loading ? "Refreshing..." : "↻ Refresh Ads"}
        </button>
      </section>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Stats */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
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

      {/* Filters */}
      <section className="rounded-2xl border border-[#E5ECE7] bg-white p-5">
        <div className="grid gap-4 lg:grid-cols-2">
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search ad title, placement or description..."
            className="rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-emerald-600"
          />

          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value as Filter)}
            className="rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none"
          >
            <option value="all">All Ads</option>
            <option value="pending">Pending</option>
            <option value="active">Active</option>
            <option value="paused">Paused</option>
            <option value="rejected">Rejected</option>
            <option value="expired">Expired</option>
          </select>
        </div>

        <p className="mt-3 text-xs text-gray-400">
          Showing {filteredAds.length} of {ads.length} advertisements
        </p>
      </section>

      {/* Ads table */}
      <section className="overflow-hidden rounded-2xl border border-[#E5ECE7] bg-white">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[950px] text-left">
            <thead className="bg-gray-50">
              <tr className="text-xs uppercase tracking-wide text-gray-500">
                <th className="px-5 py-4">Advertisement</th>
                <th className="px-5 py-4">Placement</th>
                <th className="px-5 py-4">Budget</th>
                <th className="px-5 py-4">Start Date</th>
                <th className="px-5 py-4">End Date</th>
                <th className="px-5 py-4">Status</th>
                <th className="px-5 py-4">Action</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr>
                  <td colSpan={7} className="px-5 py-14 text-center text-sm text-gray-400">
                    Loading advertisements...
                  </td>
                </tr>
              ) : filteredAds.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-5 py-14 text-center">
                    <p className="font-semibold text-gray-700">
                      No advertisements found
                    </p>
                    <p className="mt-1 text-sm text-gray-400">
                      Sponsored campaigns will appear here.
                    </p>
                  </td>
                </tr>
              ) : (
                filteredAds.map((ad) => (
                  <tr key={ad.id} className="transition hover:bg-gray-50">
                    <td className="px-5 py-4">
                      <p className="max-w-52 truncate text-sm font-semibold text-gray-900">
                        {ad.title}
                      </p>
                      <p className="mt-1 text-xs text-gray-400">
                        #{ad.id.slice(0, 8)}
                      </p>
                    </td>

                    <td className="px-5 py-4 text-sm capitalize text-gray-600">
                      {(ad.placement || "feed").replaceAll("_", " ")}
                    </td>

                    <td className="px-5 py-4 text-sm font-semibold text-gray-800">
                      Rs. {Number(ad.budget || 0).toLocaleString("en-PK")}
                    </td>

                    <td className="px-5 py-4 text-sm text-gray-500">
                      {ad.start_date
                        ? new Date(ad.start_date).toLocaleDateString()
                        : "—"}
                    </td>

                    <td className="px-5 py-4 text-sm text-gray-500">
                      {ad.end_date
                        ? new Date(ad.end_date).toLocaleDateString()
                        : "—"}
                    </td>

                    <td className="px-5 py-4">
                      <StatusBadge status={ad.status} />
                    </td>

                    <td className="px-5 py-4">
                      <button
                        onClick={() => openAd(ad)}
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

      {/* Ad details modal */}
      {selected && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={() => !processing && setSelected(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="ad-review-title"
            className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-emerald-700">
                  Campaign Management
                </p>
                <h2 id="ad-review-title" className="mt-1 text-xl font-bold text-gray-900">
                  {selected.title}
                </h2>
              </div>

              <button
                disabled={processing}
                onClick={() => setSelected(null)}
                className="rounded-lg px-3 py-1 text-xl text-gray-400 hover:bg-gray-100"
                aria-label="Close"
              >
                ×
              </button>
            </div>

            <div className="mt-6 space-y-4">
              <Detail label="Advertisement ID" value={selected.id} />
              <Detail label="Listing ID" value={selected.listing_id} />
              <Detail label="Owner ID" value={selected.user_id} />
              <Detail label="Placement" value={selected.placement} />
              <Detail
                label="Budget"
                value={`Rs. ${Number(selected.budget || 0).toLocaleString("en-PK")}`}
              />
              <Detail label="Start Date" value={selected.start_date ? new Date(selected.start_date).toLocaleDateString() : null} />
              <Detail label="End Date" value={selected.end_date ? new Date(selected.end_date).toLocaleDateString() : null} />
              <Detail label="Status" value={selected.status} />
              <Detail label="Created" value={new Date(selected.created_at).toLocaleString()} />

              <div>
                <p className="text-sm font-semibold text-gray-700">
                  Campaign Description
                </p>
                <p className="mt-2 whitespace-pre-wrap rounded-xl bg-gray-50 p-4 text-sm leading-6 text-gray-600">
                  {selected.description || "No description provided."}
                </p>
              </div>
            </div>

            <div className="mt-6">
              <p className="mb-3 text-sm font-semibold text-gray-700">
                Change Advertisement Status
              </p>

              <div className="grid grid-cols-2 gap-3">
                {selected.status === "pending" && (
                  <button
                    disabled={processing}
                    onClick={() => void updateAd(selected, "active")}
                    className="rounded-xl bg-emerald-700 px-4 py-3 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-50"
                  >
                    Approve & Activate
                  </button>
                )}

                {selected.status === "pending" && (
                  <button
                    disabled={processing}
                    onClick={() => void updateAd(selected, "rejected")}
                    className="rounded-xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-700 hover:bg-red-100 disabled:opacity-50"
                  >
                    Reject Ad
                  </button>
                )}

                {selected.status === "active" && (
                  <button
                    disabled={processing}
                    onClick={() => void updateAd(selected, "paused")}
                    className="rounded-xl bg-amber-50 px-4 py-3 text-sm font-semibold text-amber-700 hover:bg-amber-100 disabled:opacity-50"
                  >
                    Pause Ad
                  </button>
                )}

                {selected.status === "paused" && (
                  <button
                    disabled={processing}
                    onClick={() => void updateAd(selected, "active")}
                    className="rounded-xl bg-emerald-700 px-4 py-3 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-50"
                  >
                    Reactivate Ad
                  </button>
                )}

                {(selected.status === "active" || selected.status === "paused") && (
                  <button
                    disabled={processing}
                    onClick={() => void updateAd(selected, "expired")}
                    className="rounded-xl bg-gray-100 px-4 py-3 text-sm font-semibold text-gray-700 hover:bg-gray-200 disabled:opacity-50"
                  >
                    End Campaign
                  </button>
                )}
              </div>

              {processing && (
                <p className="mt-3 text-sm text-gray-500">
                  Updating campaign...
                </p>
              )}
            </div>

            <button
              disabled={processing}
              onClick={() => setSelected(null)}
              className="mt-4 w-full rounded-xl border border-gray-200 py-3 text-sm font-semibold text-gray-700 hover:bg-gray-50"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const normalized = (status || "pending").toLowerCase();

  return (
    <span
      className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${
        statusStyles[normalized] || "bg-gray-100 text-gray-600"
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
  value: string | null;
}) {
  return (
    <div className="flex flex-col gap-1 border-b border-gray-100 pb-3 sm:flex-row sm:justify-between">
      <span className="text-sm text-gray-500">{label}</span>
      <span className="break-all text-sm font-semibold capitalize text-gray-800">
        {value || "—"}
      </span>
    </div>
  );
}
