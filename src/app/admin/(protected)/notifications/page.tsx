
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";

type Notification = {
  id: string;
  title: string;
  message: string;
  type: string;
  audience: string;
  status: string;
  created_at: string;
  sent_at: string | null;
};

type FormData = {
  title: string;
  message: string;
  type: string;
  audience: string;
  status: "draft" | "sent";
};

const initialForm: FormData = {
  title: "",
  message: "",
  type: "announcement",
  audience: "all",
  status: "draft",
};

export default function AdminNotificationsPage() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [modalOpen, setModalOpen] = useState(false);
  const [selected, setSelected] = useState<Notification | null>(null);
  const [form, setForm] = useState<FormData>(initialForm);

  const supabase = useMemo(() => createClient(), []);

  const loadNotifications = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const { data, error } = await supabase
        .from("notifications")
        .select("id,title,message,type,audience,status,created_at,sent_at")
        .order("created_at", { ascending: false });

      if (error) throw error;

      setNotifications((data ?? []) as Notification[]);
    } catch (err) {
      console.error(err);
      setError(
        err instanceof Error ? err.message : "Could not load notifications."
      );
    } finally {
      setLoading(false);
    }
  }, [supabase]);

  useEffect(() => {
    void loadNotifications();
  }, [loadNotifications]);

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();

    return notifications.filter((item) => {
      const matchesFilter = filter === "all" || item.status === filter;

      const matchesSearch =
        !query ||
        [item.title, item.message, item.type, item.audience]
          .filter(Boolean)
          .some((value) => value!.toLowerCase().includes(query));

      return matchesFilter && matchesSearch;
    });
  }, [notifications, search, filter]);

  const stats = [
    { label: "Total Notifications", value: notifications.length },
    {
      label: "Sent",
      value: notifications.filter((n) => n.status === "sent").length,
    },
    {
      label: "Drafts",
      value: notifications.filter((n) => n.status === "draft").length,
    },
  ];

  function openCreate() {
    setSelected(null);
    setForm(initialForm);
    setError("");
    setModalOpen(true);
  }

  function openEdit(item: Notification) {
    setSelected(item);
    setForm({
      title: item.title,
      message: item.message,
      type: item.type,
      audience: item.audience,
      status: item.status === "sent" ? "sent" : "draft",
    });
    setError("");
    setModalOpen(true);
  }

  async function saveNotification(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!form.title.trim() || !form.message.trim()) {
      setError("Title and message are required.");
      return;
    }

    if (selected?.status === "sent") {
      setError("Published notifications cannot be edited.");
      return;
    }

    setSaving(true);
    setError("");

    try {
      const payload = {
        title: form.title.trim(),
        message: form.message.trim(),
        type: form.type,
        audience: form.audience,
        status: form.status,
        sent_at: form.status === "sent" ? new Date().toISOString() : null,
      };

      if (selected) {
        const { data, error } = await supabase
          .from("notifications")
          .update(payload)
          .eq("id", selected.id)
          .eq("status", "draft")
          .select("id,title,message,type,audience,status,created_at,sent_at")
          .single();

        if (error) throw error;

        setNotifications((current) =>
          current.map((n) => n.id === selected.id ? data as Notification : n)
        );
      } else {
        const { data, error } = await supabase
          .from("notifications")
          .insert(payload)
          .select("id,title,message,type,audience,status,created_at,sent_at")
          .single();

        if (error) throw error;

        setNotifications((current) => [data as Notification, ...current]);
      }

      setModalOpen(false);
      setSelected(null);
      setForm(initialForm);
    } catch (err) {
      console.error(err);
      setError(
        err instanceof Error ? err.message : "Could not save notification."
      );
    } finally {
      setSaving(false);
    }
  }

  async function deleteNotification(item: Notification) {
    if (item.status === "sent") {
      setError("Published notifications cannot be deleted from this page.");
      return;
    }

    if (!window.confirm(`Delete draft "${item.title}"?`)) return;

    const { error } = await supabase
      .from("notifications")
      .delete()
      .eq("id", item.id)
      .eq("status", "draft");

    if (error) {
      setError(error.message);
      return;
    }

    setNotifications((current) => current.filter((n) => n.id !== item.id));
  }

  return (
    <div className="space-y-7">
      {/* Header */}
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm font-semibold text-emerald-700">
            Communication Center
          </p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-gray-900">
            Notifications
          </h1>
          <p className="mt-2 text-sm text-gray-500">
            Manage announcements and communication across ReUse.
          </p>
        </div>

        <button
          onClick={openCreate}
          className="rounded-xl bg-emerald-700 px-5 py-3 text-sm font-semibold text-white hover:bg-emerald-800"
        >
          + Create Notification
        </button>
      </section>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Stats */}
      <section className="grid gap-4 sm:grid-cols-3">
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
            placeholder="Search notifications..."
            className="rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-emerald-600"
          />

          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none"
          >
            <option value="all">All Notifications</option>
            <option value="sent">Published</option>
            <option value="draft">Drafts</option>
          </select>
        </div>
      </section>

      {/* Notification history */}
      <section className="overflow-hidden rounded-2xl border border-[#E5ECE7] bg-white">
        <div className="border-b border-gray-100 px-5 py-4">
          <h2 className="font-bold text-gray-900">Notification History</h2>
          <p className="mt-1 text-xs text-gray-400">
            {filtered.length} notifications
          </p>
        </div>

        <div className="divide-y divide-gray-100">
          {loading ? (
            <p className="p-12 text-center text-sm text-gray-400">
              Loading notifications...
            </p>
          ) : filtered.length === 0 ? (
            <div className="p-12 text-center">
              <p className="text-3xl">🔔</p>
              <p className="mt-3 font-semibold text-gray-800">
                No notifications found
              </p>
              <p className="mt-1 text-sm text-gray-400">
                Create your first announcement.
              </p>
            </div>
          ) : (
            filtered.map((item) => (
              <article
                key={item.id}
                className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center"
              >
                <div className="flex gap-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-xl">
                    {item.type === "donation" ? "💚" :
                     item.type === "listing" ? "📦" :
                     item.type === "verification" ? "✓" :
                     item.type === "alert" ? "⚠️" : "🔔"}
                  </div>

                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-semibold text-gray-900">
                        {item.title}
                      </h3>
                      <StatusBadge status={item.status} />
                    </div>

                    <p className="mt-1 max-w-2xl text-sm text-gray-500">
                      {item.message}
                    </p>

                    <p className="mt-2 text-xs text-gray-400">
                      {item.type} · {item.audience} ·{" "}
                      {new Date(item.created_at).toLocaleDateString()}
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 gap-2">
                  <button
                    onClick={() => openEdit(item)}
                    disabled={item.status === "sent"}
                    className="rounded-lg border border-gray-200 px-3 py-2 text-xs font-semibold text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    {item.status === "sent" ? "Published" : "Edit"}
                  </button>

                  {item.status === "draft" && (
                    <button
                      onClick={() => void deleteNotification(item)}
                      className="rounded-lg bg-red-50 px-3 py-2 text-xs font-semibold text-red-600 hover:bg-red-100"
                    >
                      Delete
                    </button>
                  )}
                </div>
              </article>
            ))
          )}
        </div>
      </section>

      {/* Create notification modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={() => !saving && setModalOpen(false)}
        >
          <form
            onSubmit={saveNotification}
            className="max-h-[90vh] w-full max-w-xl space-y-5 overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-emerald-700">
                  Communication Center
                </p>
                <h2 className="mt-1 text-xl font-bold text-gray-900">
                  {selected ? "Edit Draft" : "Create Notification"}
                </h2>
              </div>

              <button
                type="button"
                disabled={saving}
                onClick={() => setModalOpen(false)}
                className="rounded-lg px-3 py-1 text-xl text-gray-400 hover:bg-gray-100"
              >
                ×
              </button>
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-700">
                Notification Title *
              </label>
              <input
                required
                maxLength={120}
                value={form.title}
                onChange={(e) =>
                  setForm((current) => ({ ...current, title: e.target.value }))
                }
                placeholder="e.g. Welcome to ReUse"
                className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-emerald-600"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-700">
                Message *
              </label>
              <textarea
                required
                rows={4}
                maxLength={2000}
                value={form.message}
                onChange={(e) =>
                  setForm((current) => ({ ...current, message: e.target.value }))
                }
                placeholder="Write your notification..."
                className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-emerald-600"
              />
              <p className="mt-1 text-right text-xs text-gray-400">
                {form.message.length}/2000
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Notification Type
                </label>
                <select
                  value={form.type}
                  onChange={(e) =>
                    setForm((current) => ({ ...current, type: e.target.value }))
                  }
                  className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm"
                >
                  <option value="announcement">Announcement</option>
                  <option value="listing">Listing</option>
                  <option value="donation">Donation</option>
                  <option value="verification">Verification</option>
                  <option value="alert">Important Alert</option>
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Target Audience
                </label>
                <select
                  value={form.audience}
                  onChange={(e) =>
                    setForm((current) => ({
                      ...current,
                      audience: e.target.value,
                    }))
                  }
                  className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm"
                >
                  <option value="all">All Users</option>
                  <option value="individual">Individual Users</option>
                  <option value="ngo">NGO Accounts</option>
                </select>
              </div>
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-700">
                Publishing Option
              </label>
              <select
                value={form.status}
                onChange={(e) =>
                  setForm((current) => ({
                    ...current,
                    status: e.target.value as "draft" | "sent",
                  }))
                }
                className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm"
              >
                <option value="draft">Save as Draft</option>
                <option value="sent">Publish Notification</option>
              </select>
            </div>

            {form.status === "sent" && (
              <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
                Publishing is intended to send this notification to the selected
                audience. Actual delivery requires a server-side publishing
                workflow.
              </div>
            )}

            <div className="flex gap-3">
              <button
                type="button"
                disabled={saving}
                onClick={() => setModalOpen(false)}
                className="flex-1 rounded-xl border border-gray-200 py-3 text-sm font-semibold text-gray-700"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={saving}
                className="flex-1 rounded-xl bg-emerald-700 py-3 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-50"
              >
                {saving ? "Saving..." :
                  form.status === "sent" ? "Publish" : "Save Draft"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const isSent = status === "sent";

  return (
    <span
      className={`rounded-full px-3 py-1 text-xs font-semibold ${
        isSent
          ? "bg-emerald-50 text-emerald-700"
          : "bg-amber-50 text-amber-700"
      }`}
    >
      {isSent ? "Published" : "Draft"}
    </span>
  );
}
