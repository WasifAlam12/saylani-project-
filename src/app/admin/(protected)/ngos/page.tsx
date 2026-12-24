
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";

type NGO = {
  id: string;
  profile_id: string | null;
  name: string;
  registration_number: string | null;
  email: string | null;
  phone: string | null;
  city: string | null;
  address: string | null;
  description: string | null;
  verification_status: string;
  created_at: string;
};

type Filter = "all" | "pending" | "verified" | "rejected";

export default function AdminNGOsPage() {
  const [ngos, setNgos] = useState<NGO[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [selectedNGO, setSelectedNGO] = useState<NGO | null>(null);
  const [processingId, setProcessingId] = useState<string | null>(null);

  const supabase = useMemo(() => createClient(), []);

  const loadNGOs = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const { data, error } = await supabase
        .from("ngos")
        .select(
          "id,profile_id,name,registration_number,email,phone,city,address,description,verification_status,created_at"
        )
        .order("created_at", { ascending: false });

      if (error) throw error;

      setNgos((data ?? []) as NGO[]);
    } catch (err) {
      console.error("NGO loading error:", err);
      setError(
        err instanceof Error ? err.message : "Unable to load NGO applications."
      );
    } finally {
      setLoading(false);
    }
  }, [supabase]);

  useEffect(() => {
    void loadNGOs();
  }, [loadNGOs]);

  const filteredNGOs = useMemo(() => {
    const query = search.trim().toLowerCase();

    return ngos.filter((ngo) => {
      const matchesFilter =
        filter === "all" || ngo.verification_status === filter;

      const matchesSearch =
        !query ||
        [
          ngo.name,
          ngo.registration_number,
          ngo.email,
          ngo.phone,
          ngo.city,
        ]
          .filter(Boolean)
          .some((value) => value!.toLowerCase().includes(query));

      return matchesFilter && matchesSearch;
    });
  }, [ngos, search, filter]);

  const stats = [
    { label: "Total NGOs", value: ngos.length },
    {
      label: "Pending Review",
      value: ngos.filter((ngo) => ngo.verification_status === "pending").length,
    },
    {
      label: "Verified NGOs",
      value: ngos.filter((ngo) => ngo.verification_status === "verified").length,
    },
    {
      label: "Rejected", 
      value: ngos.filter((ngo) => ngo.verification_status === "rejected").length,
    },
  ];

  async function updateVerification(
    ngo: NGO,
    status: "verified" | "rejected"
  ) {
    const message =
      status === "verified"
        ? `Verify ${ngo.name}?`
        : `Reject the application from ${ngo.name}?`;

    if (!window.confirm(message)) return;

    setProcessingId(ngo.id);
    setError(null);

    try {
      const { error } = await supabase
        .from("ngos")
        .update({ verification_status: status })
        .eq("id", ngo.id);

      if (error) throw error;

      setNgos((current) =>
        current.map((item) =>
          item.id === ngo.id
            ? { ...item, verification_status: status }
            : item
        )
      );

      setSelectedNGO((current) =>
        current?.id === ngo.id
          ? { ...current, verification_status: status }
          : current
      );
    } catch (err) {
      console.error("NGO verification error:", err);
      setError(
        err instanceof Error
          ? err.message
          : "Could not update NGO verification."
      );
    } finally {
      setProcessingId(null);
    }
  }

  return (
    <div className="space-y-7">
      {/* Header */}
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm font-semibold text-emerald-700">
            Trust & Verification
          </p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-gray-900">
            NGO Verification
          </h1>
          <p className="mt-2 text-sm text-gray-500">
            Review organizations before allowing them to receive donations.
          </p>
        </div>

        <button
          onClick={() => void loadNGOs()}
          disabled={loading}
          className="rounded-xl border border-gray-200 bg-white px-5 py-3 text-sm font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-50"
        >
          {loading ? "Refreshing..." : "↻ Refresh NGOs"}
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
          <p className="font-semibold">Verification operation failed</p>
          <p className="mt-1">{error}</p>
        </div>
      )}

      {/* Search and Filters */}
      <section className="rounded-2xl border border-[#E5ECE7] bg-white p-5">
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search NGO name, registration number, email..."
            className="rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-emerald-600"
          />

          <select
            value={filter}
            onChange={(event) => setFilter(event.target.value as Filter)}
            className="rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none"
          >
            <option value="all">All Applications</option>
            <option value="pending">Pending Review</option>
            <option value="verified">Verified</option>
            <option value="rejected">Rejected</option>
          </select>
        </div>

        <p className="mt-3 text-xs text-gray-400">
          Showing {filteredNGOs.length} of {ngos.length} organizations
        </p>
      </section>

      {/* NGO Table */}
      <section className="overflow-hidden rounded-2xl border border-[#E5ECE7] bg-white">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[850px] text-left">
            <thead className="bg-gray-50">
              <tr className="text-xs uppercase tracking-wide text-gray-500">
                <th className="px-5 py-4">Organization</th>
                <th className="px-5 py-4">Registration</th>
                <th className="px-5 py-4">Contact</th>
                <th className="px-5 py-4">City</th>
                <th className="px-5 py-4">Applied</th>
                <th className="px-5 py-4">Status</th>
                <th className="px-5 py-4">Action</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr>
                  <td colSpan={7} className="px-5 py-14 text-center text-sm text-gray-400">
                    Loading NGO applications...
                  </td>
                </tr>
              ) : filteredNGOs.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-5 py-14 text-center">
                    <p className="font-semibold text-gray-700">
                      No NGO applications found
                    </p>
                    <p className="mt-1 text-sm text-gray-400">
                      New NGO registrations will appear here.
                    </p>
                  </td>
                </tr>
              ) : (
                filteredNGOs.map((ngo) => (
                  <tr key={ngo.id} className="transition hover:bg-gray-50">
                    <td className="px-5 py-4">
                      <p className="max-w-48 truncate text-sm font-semibold text-gray-900">
                        {ngo.name}
                      </p>
                      <p className="mt-1 text-xs text-gray-400">
                        {ngo.email || "No email provided"}
                      </p>
                    </td>

                    <td className="px-5 py-4 text-sm text-gray-600">
                      {ngo.registration_number || "—"}
                    </td>

                    <td className="px-5 py-4 text-sm text-gray-600">
                      {ngo.phone || "—"}
                    </td>

                    <td className="px-5 py-4 text-sm text-gray-600">
                      {ngo.city || "—"}
                    </td>

                    <td className="px-5 py-4 text-sm text-gray-500">
                      {ngo.created_at
                        ? new Date(ngo.created_at).toLocaleDateString()
                        : "—"}
                    </td>

                    <td className="px-5 py-4">
                      <StatusBadge status={ngo.verification_status} />
                    </td>

                    <td className="px-5 py-4">
                      <button
                        onClick={() => setSelectedNGO(ngo)}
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

      {/* NGO Review Modal */}
      {selectedNGO && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={() => setSelectedNGO(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="ngo-review-title"
            className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h2 id="ngo-review-title" className="text-xl font-bold text-gray-900">
                NGO Application Review
              </h2>
              <button
                onClick={() => setSelectedNGO(null)}
                className="rounded-lg px-3 py-1 text-xl text-gray-400 hover:bg-gray-100"
                aria-label="Close"
              >
                ×
              </button>
            </div>

            <div className="mt-6 space-y-4">
              <Detail label="Organization" value={selectedNGO.name} />
              <Detail label="Registration Number" value={selectedNGO.registration_number} />
              <Detail label="Email" value={selectedNGO.email} />
              <Detail label="Phone" value={selectedNGO.phone} />
              <Detail label="City" value={selectedNGO.city} />
              <Detail label="Address" value={selectedNGO.address} />
              <Detail label="Description" value={selectedNGO.description} />
              <Detail label="Application Status" value={selectedNGO.verification_status} />
              <Detail
                label="Application Date"
                value={new Date(selectedNGO.created_at).toLocaleString()}
              />
              <Detail label="Profile ID" value={selectedNGO.profile_id} />
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              {selectedNGO.verification_status !== "verified" && (
                <button
                  disabled={processingId === selectedNGO.id}
                  onClick={() =>
                    void updateVerification(selectedNGO, "verified")
                  }
                  className="flex-1 rounded-xl bg-emerald-700 px-4 py-3 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-50"
                >
                  {processingId === selectedNGO.id ? "Processing..." : "Verify NGO"}
                </button>
              )}

              {selectedNGO.verification_status !== "rejected" && (
                <button
                  disabled={processingId === selectedNGO.id}
                  onClick={() =>
                    void updateVerification(selectedNGO, "rejected")
                  }
                  className="flex-1 rounded-xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-700 hover:bg-red-100 disabled:opacity-50"
                >
                  Reject Application
                </button>
              )}
            </div>

            <button
              onClick={() => setSelectedNGO(null)}
              className="mt-3 w-full rounded-xl border border-gray-200 py-3 text-sm font-semibold text-gray-700 hover:bg-gray-50"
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

  const styles: Record<string, string> = {
    pending: "bg-amber-50 text-amber-700",
    verified: "bg-emerald-50 text-emerald-700",
    rejected: "bg-red-50 text-red-700",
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
