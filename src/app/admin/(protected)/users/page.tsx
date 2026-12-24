
"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

type Profile = {
  id: string;
  full_name: string | null;
  username: string | null;
  email: string | null;
  phone: string | null;
  city: string | null;
  area: string | null;
  account_type: "individual" | "ngo" | string;
  verification_status: string | null;
  created_at: string;
};

type Filter = "all" | "individual" | "ngo";

export default function AdminUsersPage() {
  const [users, setUsers] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [selectedUser, setSelectedUser] = useState<Profile | null>(null);

  async function loadUsers() {
    setLoading(true);
    setError(null);

    try {
      const supabase = createClient();

      const { data, error } = await supabase
        .from("profiles")
        .select(
          "id,full_name,username,email,phone,city,area,account_type,verification_status,created_at"
        )
        .order("created_at", { ascending: false });

      if (error) throw error;

      setUsers((data ?? []) as Profile[]);
    } catch (err) {
      console.error("Users loading error:", err);
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load users."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadUsers();
  }, []);

  const filteredUsers = useMemo(() => {
    const query = search.trim().toLowerCase();

    return users.filter((user) => {
      const matchesFilter =
        filter === "all" || user.account_type === filter;

      const matchesSearch =
        !query ||
        [
          user.full_name,
          user.username,
          user.email,
          user.phone,
          user.city,
        ]
          .filter(Boolean)
          .some((value) => value!.toLowerCase().includes(query));

      return matchesFilter && matchesSearch;
    });
  }, [users, search, filter]);

  const individualCount = users.filter(
    (user) => user.account_type === "individual"
  ).length;

  const ngoCount = users.filter(
    (user) => user.account_type === "ngo"
  ).length;

  return (
    <div className="space-y-7">
      {/* Header */}
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm font-semibold text-emerald-700">
            User Management
          </p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-gray-900">
            Platform Users
          </h1>
          <p className="mt-2 text-sm text-gray-500">
            Manage ReUse community members and NGO accounts.
          </p>
        </div>

        <button
          onClick={() => void loadUsers()}
          disabled={loading}
          className="rounded-xl border border-gray-200 bg-white px-5 py-3 text-sm font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-50"
        >
          {loading ? "Refreshing..." : "↻ Refresh Users"}
        </button>
      </section>

      {/* Stats */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard title="Total Users" value={users.length} icon="♙" />
        <StatCard title="Individual Accounts" value={individualCount} icon="◉" />
        <StatCard title="NGO Accounts" value={ngoCount} icon="⌂" />
      </section>

      {/* Filters */}
      <section className="rounded-2xl border border-[#E5ECE7] bg-white p-4 sm:p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="font-bold text-gray-900">All Members</h2>
            <p className="mt-1 text-xs text-gray-400">
              {filteredUsers.length} users found
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search name, email, phone..."
              className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-emerald-600 sm:w-72"
            />

            <select
              value={filter}
              onChange={(event) => setFilter(event.target.value as Filter)}
              className="rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-emerald-600"
            >
              <option value="all">All Accounts</option>
              <option value="individual">Individuals</option>
              <option value="ngo">NGOs</option>
            </select>
          </div>
        </div>
      </section>

      {/* Error */}
      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <p className="font-semibold">Could not load users</p>
          <p className="mt-1">{error}</p>
          <p className="mt-2 text-xs">
            Check that the profiles table exists and admin SELECT permissions are configured.
          </p>
        </div>
      )}

      {/* Users Table */}
      <section className="overflow-hidden rounded-2xl border border-[#E5ECE7] bg-white">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[850px] text-left">
            <thead className="bg-gray-50">
              <tr className="text-xs uppercase tracking-wide text-gray-500">
                <th className="px-5 py-4">User</th>
                <th className="px-5 py-4">Contact</th>
                <th className="px-5 py-4">Account Type</th>
                <th className="px-5 py-4">Location</th>
                <th className="px-5 py-4">Joined</th>
                <th className="px-5 py-4">Verification</th>
                <th className="px-5 py-4">Action</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr>
                  <td colSpan={7} className="px-5 py-14 text-center text-sm text-gray-400">
                    Loading users...
                  </td>
                </tr>
              ) : filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-5 py-14 text-center">
                    <p className="font-semibold text-gray-700">No users found</p>
                    <p className="mt-1 text-sm text-gray-400">
                      Try another search or filter.
                    </p>
                  </td>
                </tr>
              ) : (
                filteredUsers.map((user) => (
                  <tr key={user.id} className="transition hover:bg-gray-50">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emerald-100 font-bold text-emerald-800">
                          {(user.full_name || user.username || "U")
                            .charAt(0)
                            .toUpperCase()}
                        </div>
                        <div className="min-w-0">
                          <p className="max-w-40 truncate text-sm font-semibold text-gray-900">
                            {user.full_name || "Unnamed User"}
                          </p>
                          <p className="text-xs text-gray-400">
                            @{user.username || "no-username"}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-5 py-4">
                      <p className="text-sm text-gray-700">{user.email || "—"}</p>
                      <p className="mt-1 text-xs text-gray-400">{user.phone || "—"}</p>
                    </td>

                    <td className="px-5 py-4">
                      <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold capitalize text-blue-700">
                        {user.account_type}
                      </span>
                    </td>

                    <td className="px-5 py-4 text-sm text-gray-600">
                      {[user.area, user.city].filter(Boolean).join(", ") || "—"}
                    </td>

                    <td className="px-5 py-4 text-sm text-gray-500">
                      {user.created_at
                        ? new Date(user.created_at).toLocaleDateString()
                        : "—"}
                    </td>

                    <td className="px-5 py-4">
                      <StatusBadge status={user.verification_status} />
                    </td>

                    <td className="px-5 py-4">
                      <button
                        onClick={() => setSelectedUser(user)}
                        className="rounded-lg border border-gray-200 px-3 py-2 text-xs font-semibold text-gray-700 hover:border-emerald-500 hover:text-emerald-700"
                      >
                        View Details
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* User Details Modal */}
      {selectedUser && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={() => setSelectedUser(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="user-detail-title"
            className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h2 id="user-detail-title" className="text-xl font-bold text-gray-900">
                User Details
              </h2>
              <button
                onClick={() => setSelectedUser(null)}
                className="rounded-lg px-3 py-1 text-xl text-gray-400 hover:bg-gray-100"
                aria-label="Close details"
              >
                ×
              </button>
            </div>

            <div className="mt-6 space-y-4">
              <Detail label="Full Name" value={selectedUser.full_name} />
              <Detail label="Username" value={selectedUser.username} />
              <Detail label="Email" value={selectedUser.email} />
              <Detail label="Phone" value={selectedUser.phone} />
              <Detail label="Account Type" value={selectedUser.account_type} />
              <Detail
                label="Location"
                value={[selectedUser.area, selectedUser.city].filter(Boolean).join(", ")}
              />
              <Detail
                label="Verification"
                value={selectedUser.verification_status}
              />
              <Detail
                label="Joined"
                value={
                  selectedUser.created_at
                    ? new Date(selectedUser.created_at).toLocaleString()
                    : null
                }
              />
            </div>

            <button
              onClick={() => setSelectedUser(null)}
              className="mt-6 w-full rounded-xl bg-[#075C43] py-3 text-sm font-semibold text-white hover:bg-[#064B37]"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function StatCard({
  title,
  value,
  icon,
}: {
  title: string;
  value: number;
  icon: string;
}) {
  return (
    <div className="rounded-2xl border border-[#E5ECE7] bg-white p-5">
      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-500">{title}</p>
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-xl text-emerald-700">
          {icon}
        </span>
      </div>
      <p className="mt-4 text-3xl font-bold text-gray-900">{value}</p>
    </div>
  );
}

function StatusBadge({ status }: { status: string | null }) {
  const normalized = (status || "not submitted").toLowerCase();

  const styles: Record<string, string> = {
    verified: "bg-emerald-50 text-emerald-700",
    approved: "bg-emerald-50 text-emerald-700",
    pending: "bg-amber-50 text-amber-700",
    rejected: "bg-red-50 text-red-700",
    "not submitted": "bg-gray-100 text-gray-600",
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
      <span className="break-all text-sm font-semibold capitalize text-gray-800">
        {value || "—"}
      </span>
    </div>
  );
}
