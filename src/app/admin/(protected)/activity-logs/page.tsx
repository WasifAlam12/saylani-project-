
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";

type Activity = {
  id: string;
  actor_id: string | null;
  actor_email: string | null;
  action: string;
  entity_type: string;
  entity_id: string | null;
  description: string | null;
  metadata: Record<string, unknown> | null;
  created_at: string;
};

type Filter = "all" | "create" | "update" | "delete" | "approve" | "reject" | "login";

const actionStyles: Record<string, string> = {
  create: "bg-emerald-50 text-emerald-700",
  update: "bg-blue-50 text-blue-700",
  delete: "bg-red-50 text-red-700",
  approve: "bg-green-50 text-green-700",
  reject: "bg-orange-50 text-orange-700",
  login: "bg-purple-50 text-purple-700",
};

export default function AdminActivityLogsPage() {
  const [activities, setActivities] = useState<Activity[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [selected, setSelected] = useState<Activity | null>(null);
  const [dateFilter, setDateFilter] = useState("all");

  const supabase = useMemo(() => createClient(), []);

  const loadActivities = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const { data, error } = await supabase
        .from("admin_activity_logs")
        .select(
          "id,actor_id,actor_email,action,entity_type,entity_id,description,metadata,created_at"
        )
        .order("created_at", { ascending: false })
        .limit(500);

      if (error) throw error;

      setActivities((data ?? []) as Activity[]);
    } catch (err) {
      console.error("Activity logs error:", err);
      setError(
        err instanceof Error ? err.message : "Could not load activity logs."
      );
    } finally {
      setLoading(false);
    }
  }, [supabase]);

  useEffect(() => {
    void loadActivities();
  }, [loadActivities]);

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    const now = new Date();

    return activities.filter((item) => {
      const matchesAction =
        filter === "all" || item.action.toLowerCase() === filter;

      const created = new Date(item.created_at);
      const today = new Date(now);
      today.setHours(0, 0, 0, 0);

      const matchesDate =
        dateFilter === "all" ||
        (dateFilter === "today" && created >= today) ||
        (dateFilter === "week" &&
          created >= new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000));

      const matchesSearch =
        !query ||
        [
          item.actor_email,
          item.action,
          item.entity_type,
          item.entity_id,
          item.description,
        ]
          .filter(Boolean)
          .some((value) => value!.toLowerCase().includes(query));

      return matchesAction && matchesDate && matchesSearch;
    });
  }, [activities, search, filter, dateFilter]);

  const todayCount = activities.filter((item) => {
    const date = new Date(item.created_at);
    const today = new Date();
    return date.toDateString() === today.toDateString();
  }).length;

  const stats = [
    { label: "Total Activities", value: activities.length },
    { label: "Today's Activities", value: todayCount },
    {
      label: "Admin Actions",
      value: activities.filter((a) =>
        a.action.toLowerCase().includes("admin")
      ).length,
    },
    {
      label: "Security Events",
      value: activities.filter((a) =>
        ["login", "logout", "delete", "reject"].includes(a.action.toLowerCase())
      ).length,
    },
  ];

  return (
    <div className="space-y-7">
      {/* Header */}
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm font-semibold text-emerald-700">
            Security & Monitoring
          </p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-gray-900">
            Activity Logs
          </h1>
          <p className="mt-2 text-sm text-gray-500">
            Monitor administrative actions and important platform events.
          </p>
        </div>

        <button
          onClick={() => void loadActivities()}
          disabled={loading}
          className="rounded-xl border border-gray-200 bg-white px-5 py-3 text-sm font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-50"
        >
          {loading ? "Refreshing..." : "↻ Refresh Logs"}
        </button>
      </section>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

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

      {/* Filters */}
      <section className="rounded-2xl border border-[#E5ECE7] bg-white p-5">
        <div className="grid gap-4 lg:grid-cols-3">
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search user, action, entity or ID..."
            className="rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-emerald-600"
          />

          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value as Filter)}
            className="rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none"
          >
            <option value="all">All Actions</option>
            <option value="create">Create</option>
            <option value="update">Update</option>
            <option value="delete">Delete</option>
            <option value="approve">Approve</option>
            <option value="reject">Reject</option>
            <option value="login">Login</option>
          </select>

          <select
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
            className="rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none"
          >
            <option value="all">All Time</option>
            <option value="today">Today</option>
            <option value="week">Last 7 Days</option>
          </select>
        </div>

        <p className="mt-3 text-xs text-gray-400">
          Showing {filtered.length} of {activities.length} loaded records.
          Maximum 500 recent records.
        </p>
      </section>

      {/* Activity Timeline */}
      <section className="overflow-hidden rounded-2xl border border-[#E5ECE7] bg-white">
        <div className="border-b border-gray-100 px-5 py-4">
          <h2 className="font-bold text-gray-900">Recent Activity</h2>
          <p className="mt-1 text-xs text-gray-400">
            Latest recorded platform events
          </p>
        </div>

        <div className="divide-y divide-gray-100">
          {loading ? (
            <p className="p-12 text-center text-sm text-gray-400">
              Loading activity logs...
            </p>
          ) : filtered.length === 0 ? (
            <div className="p-12 text-center">
              <p className="text-3xl">📋</p>
              <p className="mt-3 font-semibold text-gray-800">
                No activity found
              </p>
              <p className="mt-1 text-sm text-gray-400">
                Activity records will appear here when events are logged.
              </p>
            </div>
          ) : (
            filtered.map((item) => (
              <article
                key={item.id}
                className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center"
              >
                <div className="flex min-w-0 gap-4">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gray-50 text-lg">
                    {item.action === "delete" ? "🗑️" :
                     item.action === "approve" ? "✓" :
                     item.action === "reject" ? "✕" :
                     item.action === "login" ? "🔐" :
                     item.action === "create" ? "＋" : "↻"}
                  </div>

                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-semibold capitalize text-gray-900">
                        {item.action.replaceAll("_", " ")}
                      </span>

                      <ActionBadge action={item.action} />
                      <span className="text-xs text-gray-400">
                        {item.entity_type}
                      </span>
                    </div>

                    <p className="mt-1 text-sm text-gray-600">
                      {item.description || "No activity description provided."}
                    </p>

                    <p className="mt-2 truncate text-xs text-gray-400">
                      {item.actor_email || item.actor_id || "System"} ·{" "}
                      {new Date(item.created_at).toLocaleString()}
                    </p>
                  </div>
                </div>

                <button
                  onClick={() => setSelected(item)}
                  className="shrink-0 rounded-lg border border-gray-200 px-4 py-2 text-xs font-semibold text-gray-700 hover:border-emerald-500 hover:text-emerald-700"
                >
                  Details
                </button>
              </article>
            ))
          )}
        </div>
      </section>

      {/* Details Modal */}
      {selected && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={() => setSelected(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="activity-detail-title"
            className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-emerald-700">
                  Audit Record
                </p>
                <h2 id="activity-detail-title" className="mt-1 text-xl font-bold text-gray-900">
                  Activity Details
                </h2>
              </div>

              <button
                onClick={() => setSelected(null)}
                className="rounded-lg px-3 py-1 text-xl text-gray-400 hover:bg-gray-100"
              >
                ×
              </button>
            </div>

            <div className="mt-6 space-y-4">
              <Detail label="Log ID" value={selected.id} />
              <Detail label="Actor ID" value={selected.actor_id} />
              <Detail label="Actor Email" value={selected.actor_email} />
              <Detail label="Action" value={selected.action} />
              <Detail label="Entity Type" value={selected.entity_type} />
              <Detail label="Entity ID" value={selected.entity_id} />
              <Detail label="Timestamp" value={new Date(selected.created_at).toLocaleString()} />

              <div>
                <p className="mb-2 text-sm font-semibold text-gray-700">
                  Description
                </p>
                <p className="rounded-xl bg-gray-50 p-4 text-sm text-gray-600">
                  {selected.description || "No description available."}
                </p>
              </div>

              <div>
                <p className="mb-2 text-sm font-semibold text-gray-700">
                  Metadata
                </p>
                <pre className="overflow-x-auto rounded-xl bg-gray-950 p-4 text-xs text-green-300">
                  {JSON.stringify(selected.metadata ?? {}, null, 2)}
                </pre>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function ActionBadge({ action }: { action: string }) {
  const normalized = action.toLowerCase();

  return (
    <span
      className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${
        actionStyles[normalized] || "bg-gray-100 text-gray-600"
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
      <span className="break-all text-sm font-semibold text-gray-800">
        {value || "—"}
      </span>
    </div>
  );
}
