
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";

type Complaint = {
  id: string;
  complainant_id: string | null;
  reported_user_id: string | null;
  listing_id: string | null;
  subject: string;
  description: string;
  category: string;
  priority: string;
  status: string;
  admin_notes: string | null;
  created_at: string;
};

type Filter = "all" | "open" | "under_review" | "resolved" | "dismissed";

const statusStyles: Record<string, string> = {
  open: "bg-red-50 text-red-700",
  under_review: "bg-amber-50 text-amber-700",
  resolved: "bg-emerald-50 text-emerald-700",
  dismissed: "bg-gray-100 text-gray-600",
};

const priorityStyles: Record<string, string> = {
  low: "bg-gray-100 text-gray-600",
  medium: "bg-blue-50 text-blue-700",
  high: "bg-orange-50 text-orange-700",
  urgent: "bg-red-50 text-red-700",
};

export default function AdminComplaintsPage() {
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [selected, setSelected] = useState<Complaint | null>(null);
  const [notes, setNotes] = useState("");
  const [processing, setProcessing] = useState(false);

  const supabase = useMemo(() => createClient(), []);

  const loadComplaints = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const { data, error } = await supabase
        .from("complaints")
        .select(
          "id,complainant_id,reported_user_id,listing_id,subject,description,category,priority,status,admin_notes,created_at"
        )
        .order("created_at", { ascending: false });

      if (error) throw error;

      setComplaints((data ?? []) as Complaint[]);
    } catch (err) {
      console.error("Complaints loading error:", err);
      setError(
        err instanceof Error ? err.message : "Could not load complaints."
      );
    } finally {
      setLoading(false);
    }
  }, [supabase]);

  useEffect(() => {
    void loadComplaints();
  }, [loadComplaints]);

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();

    return complaints.filter((item) => {
      const matchesFilter =
        filter === "all" || item.status === filter;

      const matchesSearch =
        !query ||
        [
          item.subject,
          item.description,
          item.category,
          item.id,
          item.status,
        ]
          .filter(Boolean)
          .some((value) => value!.toLowerCase().includes(query));

      return matchesFilter && matchesSearch;
    });
  }, [complaints, search, filter]);

  const stats = [
    { label: "Total Complaints", value: complaints.length },
    {
      label: "Open",
      value: complaints.filter((c) => c.status === "open").length,
    },
    {
      label: "Under Review",
      value: complaints.filter((c) => c.status === "under_review").length,
    },
    {
      label: "Resolved",
      value: complaints.filter((c) => c.status === "resolved").length,
    },
    {
      label: "Dismissed",
      value: complaints.filter((c) => c.status === "dismissed").length,
    },
  ];

  async function updateComplaint(status: Filter) {
    if (!selected || status === "all") return;

    setProcessing(true);
    setError("");

    try {
      const { data, error } = await supabase
        .from("complaints")
        .update({
          status,
          admin_notes: notes.trim() || null,
        })
        .eq("id", selected.id)
        .select(
          "id,complainant_id,reported_user_id,listing_id,subject,description,category,priority,status,admin_notes,created_at"
        )
        .single();

      if (error) throw error;

      const updated = data as Complaint;

      setComplaints((current) =>
        current.map((item) => item.id === updated.id ? updated : item)
      );

      setSelected(updated);
      setNotes(updated.admin_notes ?? "");
    } catch (err) {
      console.error("Complaint update error:", err);
      setError(
        err instanceof Error ? err.message : "Could not update complaint."
      );
    } finally {
      setProcessing(false);
    }
  }

  function openComplaint(item: Complaint) {
    setSelected(item);
    setNotes(item.admin_notes ?? "");
    setError("");
  }

  return (
    <div className="space-y-7">
      {/* Header */}
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm font-semibold text-emerald-700">
            Trust & Safety
          </p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-gray-900">
            Complaints
          </h1>
          <p className="mt-2 text-sm text-gray-500">
            Review reports, investigate issues and protect the ReUse community.
          </p>
        </div>

        <button
          onClick={() => void loadComplaints()}
          disabled={loading}
          className="rounded-xl border border-gray-200 bg-white px-5 py-3 text-sm font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-50"
        >
          {loading ? "Refreshing..." : "↻ Refresh"}
        </button>
      </section>

      {/* Error */}
      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Stats */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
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

      {/* Search and filter */}
      <section className="rounded-2xl border border-[#E5ECE7] bg-white p-5">
        <div className="grid gap-4 lg:grid-cols-2">
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search complaint, category or description..."
            className="rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-emerald-600"
          />

          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value as Filter)}
            className="rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none"
          >
            <option value="all">All Complaints</option>
            <option value="open">Open</option>
            <option value="under_review">Under Review</option>
            <option value="resolved">Resolved</option>
            <option value="dismissed">Dismissed</option>
          </select>
        </div>

        <p className="mt-3 text-xs text-gray-400">
          Showing {filtered.length} of {complaints.length} complaints
        </p>
      </section>

      {/* Complaints table */}
      <section className="overflow-hidden rounded-2xl border border-[#E5ECE7] bg-white">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] text-left">
            <thead className="bg-gray-50">
              <tr className="text-xs uppercase tracking-wide text-gray-500">
                <th className="px-5 py-4">Complaint</th>
                <th className="px-5 py-4">Category</th>
                <th className="px-5 py-4">Priority</th>
                <th className="px-5 py-4">Reported User</th>
                <th className="px-5 py-4">Date</th>
                <th className="px-5 py-4">Status</th>
                <th className="px-5 py-4">Action</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr>
                  <td colSpan={7} className="px-5 py-14 text-center text-sm text-gray-400">
                    Loading complaints...
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-5 py-14 text-center">
                    <p className="font-semibold text-gray-700">
                      No complaints found
                    </p>
                    <p className="mt-1 text-sm text-gray-400">
                      Reported issues will appear here.
                    </p>
                  </td>
                </tr>
              ) : (
                filtered.map((item) => (
                  <tr key={item.id} className="transition hover:bg-gray-50">
                    <td className="px-5 py-4">
                      <p className="max-w-52 truncate text-sm font-semibold text-gray-900">
                        {item.subject}
                      </p>
                      <p className="mt-1 text-xs text-gray-400">
                        #{item.id.slice(0, 8)}
                      </p>
                    </td>

                    <td className="px-5 py-4 text-sm capitalize text-gray-600">
                      {(item.category || "general").replaceAll("_", " ")}
                    </td>

                    <td className="px-5 py-4">
                      <span className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${priorityStyles[item.priority] || priorityStyles.medium}`}>
                        {item.priority || "medium"}
                      </span>
                    </td>

                    <td className="px-5 py-4 text-sm text-gray-500">
                      {item.reported_user_id
                        ? item.reported_user_id.slice(0, 8)
                        : "—"}
                    </td>

                    <td className="px-5 py-4 text-sm text-gray-500">
                      {new Date(item.created_at).toLocaleDateString()}
                    </td>

                    <td className="px-5 py-4">
                      <span className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${statusStyles[item.status] || statusStyles.open}`}>
                        {(item.status || "open").replaceAll("_", " ")}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <button
                        onClick={() => openComplaint(item)}
                        className="rounded-lg border border-gray-200 px-3 py-2 text-xs font-semibold text-gray-700 hover:border-emerald-500 hover:text-emerald-700"
                      >
                        Review
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Review modal */}
      {selected && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={() => !processing && setSelected(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="complaint-title"
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-emerald-700">
                  Complaint Review
                </p>
                <h2 id="complaint-title" className="mt-1 text-xl font-bold text-gray-900">
                  {selected.subject}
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
              <Detail label="Complaint ID" value={selected.id} />
              <Detail label="Category" value={selected.category} />
              <Detail label="Priority" value={selected.priority} />
              <Detail label="Complainant ID" value={selected.complainant_id} />
              <Detail label="Reported User ID" value={selected.reported_user_id} />
              <Detail label="Listing ID" value={selected.listing_id} />
              <Detail label="Date Submitted" value={new Date(selected.created_at).toLocaleString()} />

              <div>
                <p className="text-sm font-semibold text-gray-700">
                  Complaint Description
                </p>
                <p className="mt-2 whitespace-pre-wrap rounded-xl bg-gray-50 p-4 text-sm leading-6 text-gray-600">
                  {selected.description}
                </p>
              </div>

              <div>
                <label className="text-sm font-semibold text-gray-700">
                  Admin Investigation Notes
                </label>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  rows={4}
                  maxLength={3000}
                  placeholder="Write investigation findings or resolution details..."
                  className="mt-2 w-full rounded-xl border border-gray-200 p-4 text-sm outline-none focus:border-emerald-600"
                />
                <p className="mt-1 text-right text-xs text-gray-400">
                  {notes.length}/3000 characters
                </p>
              </div>

              <div>
                <p className="mb-3 text-sm font-semibold text-gray-700">
                  Update Complaint Status
                </p>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <button
                    disabled={processing}
                    onClick={() => void updateComplaint("under_review")}
                    className="rounded-xl bg-amber-50 px-4 py-3 text-sm font-semibold text-amber-700 hover:bg-amber-100 disabled:opacity-50"
                  >
                    Under Review
                  </button>

                  <button
                    disabled={processing}
                    onClick={() => void updateComplaint("resolved")}
                    className="rounded-xl bg-emerald-700 px-4 py-3 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-50"
                  >
                    Resolve
                  </button>

                  <button
                    disabled={processing}
                    onClick={() => void updateComplaint("dismissed")}
                    className="rounded-xl bg-gray-100 px-4 py-3 text-sm font-semibold text-gray-700 hover:bg-gray-200 disabled:opacity-50"
                  >
                    Dismiss
                  </button>
                </div>

                {processing && (
                  <p className="mt-3 text-sm text-gray-500">
                    Saving complaint update...
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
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
