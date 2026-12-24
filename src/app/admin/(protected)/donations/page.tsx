
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";

type Donation = {
  id: string;
  listing_id: string | null;
  donor_id: string | null;
  ngo_id: string | null;
  status: string;
  created_at: string;
  notes: string | null;
};

type DonationFilter =
  | "all"
  | "pending"
  | "approved"
  | "completed"
  | "cancelled";

type ListingInfo = {
  id: string;
  title: string;
  listing_type: string;
};

type ProfileInfo = {
  id: string;
  full_name: string | null;
  email: string | null;
  phone: string | null;
};

type NgoInfo = {
  id: string;
  name: string;
};

type DonationRow = Donation & {
  listing: ListingInfo | null;
  donor: ProfileInfo | null;
  ngo: NgoInfo | null;
};

export default function AdminDonationsPage() {
  const [donations, setDonations] = useState<DonationRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<DonationFilter>("all");
  const [selectedDonation, setSelectedDonation] =
    useState<DonationRow | null>(null);
  const [processingId, setProcessingId] = useState<string | null>(null);

  const supabase = useMemo(() => createClient(), []);

  const loadDonations = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const { data, error } = await supabase
        .from("donations")
        .select(`
          id,
          listing_id,
          donor_id,
          ngo_id,
          status,
          created_at,
          notes,
          listing:listings (
            id,
            title,
            listing_type
          ),
          donor:profiles!donations_donor_id_fkey (
            id,
            full_name,
            email,
            phone
          ),
          ngo:ngos (
            id,
            name
          )
        `)
        .order("created_at", { ascending: false });

      if (error) throw error;

      const rows = (data ?? []) as unknown as Array<
        Donation & {
          listing: ListingInfo | ListingInfo[] | null;
          donor: ProfileInfo | ProfileInfo[] | null;
          ngo: NgoInfo | NgoInfo[] | null;
        }
      >;

      setDonations(
        rows.map((item) => ({
          ...item,
          listing: Array.isArray(item.listing)
            ? item.listing[0] ?? null
            : item.listing,
          donor: Array.isArray(item.donor)
            ? item.donor[0] ?? null
            : item.donor,
          ngo: Array.isArray(item.ngo)
            ? item.ngo[0] ?? null
            : item.ngo,
        }))
      );
    } catch (err) {
      console.error("Donation loading error:", err);
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load donations."
      );
    } finally {
      setLoading(false);
    }
  }, [supabase]);

  useEffect(() => {
    void loadDonations();
  }, [loadDonations]);

  const filteredDonations = useMemo(() => {
    const query = search.trim().toLowerCase();

    return donations.filter((donation) => {
      const matchesStatus =
        filter === "all" || donation.status === filter;

      const searchValues = [
        donation.listing?.title,
        donation.donor?.full_name,
        donation.donor?.email,
        donation.ngo?.name,
        donation.id,
      ];

      const matchesSearch =
        !query ||
        searchValues
          .filter(Boolean)
          .some((value) => value!.toLowerCase().includes(query));

      return matchesStatus && matchesSearch;
    });
  }, [donations, search, filter]);

  const stats = [
    {
      title: "Total Donations",
      value: donations.length,
      description: "All donation records",
    },
    {
      title: "Pending",
      value: donations.filter((d) => d.status === "pending").length,
      description: "Awaiting review",
    },
    {
      title: "Approved",
      value: donations.filter((d) => d.status === "approved").length,
      description: "Accepted requests",
    },
    {
      title: "Completed",
      value: donations.filter((d) => d.status === "completed").length,
      description: "Successfully completed",
    },
  ];

  async function updateDonationStatus(
    donation: DonationRow,
    status: "approved" | "completed" | "cancelled"
  ) {
    const messages = {
      approved: "Approve this donation request?",
      completed: "Mark this donation as completed?",
      cancelled: "Cancel this donation request?",
    };

    if (!window.confirm(messages[status])) return;

    setProcessingId(donation.id);
    setError(null);

    try {
      const { error } = await supabase
        .from("donations")
        .update({ status })
        .eq("id", donation.id);

      if (error) throw error;

      setDonations((current) =>
        current.map((item) =>
          item.id === donation.id ? { ...item, status } : item
        )
      );

      setSelectedDonation((current) =>
        current?.id === donation.id
          ? { ...current, status }
          : current
      );
    } catch (err) {
      console.error("Donation update error:", err);
      setError(
        err instanceof Error
          ? err.message
          : "Could not update donation."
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
            Community Impact
          </p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-gray-900">
            Donations Management
          </h1>
          <p className="mt-2 text-sm text-gray-500">
            Monitor direct donations and their progress.
          </p>
        </div>

        <button
          onClick={() => void loadDonations()}
          disabled={loading}
          className="rounded-xl border border-gray-200 bg-white px-5 py-3 text-sm font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-50"
        >
          {loading ? "Refreshing..." : "↻ Refresh Donations"}
        </button>
      </section>

      {/* Statistics */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <div
            key={stat.title}
            className="rounded-2xl border border-[#E5ECE7] bg-white p-5"
          >
            <p className="text-sm text-gray-500">{stat.title}</p>
            <p className="mt-4 text-3xl font-bold text-gray-900">
              {loading ? "…" : stat.value}
            </p>
            <p className="mt-1 text-xs text-gray-400">
              {stat.description}
            </p>
          </div>
        ))}
      </section>

      {/* Error */}
      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <p className="font-semibold">Donation operation failed</p>
          <p className="mt-1">{error}</p>
        </div>
      )}

      {/* Filters */}
      <section className="rounded-2xl border border-[#E5ECE7] bg-white p-5">
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search donor, NGO, product or ID..."
            className="rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-emerald-600"
          />

          <select
            value={filter}
            onChange={(event) =>
              setFilter(event.target.value as DonationFilter)
            }
            className="rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none"
          >
            <option value="all">All Donations</option>
            <option value="pending">Pending</option>
            <option value="approved">Approved</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>

        <p className="mt-3 text-xs text-gray-400">
          Showing {filteredDonations.length} of {donations.length} records
        </p>
      </section>

      {/* Donations Table */}
      <section className="overflow-hidden rounded-2xl border border-[#E5ECE7] bg-white">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[850px] text-left">
            <thead className="bg-gray-50">
              <tr className="text-xs uppercase tracking-wide text-gray-500">
                <th className="px-5 py-4">Donation</th>
                <th className="px-5 py-4">Donor</th>
                <th className="px-5 py-4">NGO</th>
                <th className="px-5 py-4">Date</th>
                <th className="px-5 py-4">Status</th>
                <th className="px-5 py-4">Action</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-5 py-14 text-center text-sm text-gray-400">
                    Loading donations...
                  </td>
                </tr>
              ) : filteredDonations.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-14 text-center">
                    <p className="font-semibold text-gray-700">
                      No donations found
                    </p>
                    <p className="mt-1 text-sm text-gray-400">
                      Donations will appear here when records are created.
                    </p>
                  </td>
                </tr>
              ) : (
                filteredDonations.map((donation) => (
                  <tr key={donation.id} className="transition hover:bg-gray-50">
                    <td className="px-5 py-4">
                      <p className="max-w-48 truncate text-sm font-semibold text-gray-900">
                        {donation.listing?.title || "Unknown listing"}
                      </p>
                      <p className="mt-1 text-xs text-gray-400">
                        ID: {donation.id.slice(0, 8)}
                      </p>
                    </td>

                    <td className="px-5 py-4">
                      <p className="text-sm font-semibold text-gray-700">
                        {donation.donor?.full_name || "Unknown donor"}
                      </p>
                      <p className="mt-1 text-xs text-gray-400">
                        {donation.donor?.email || "—"}
                      </p>
                    </td>

                    <td className="px-5 py-4 text-sm text-gray-700">
                      {donation.ngo?.name || "Not assigned"}
                    </td>

                    <td className="px-5 py-4 text-sm text-gray-500">
                      {new Date(donation.created_at).toLocaleDateString()}
                    </td>

                    <td className="px-5 py-4">
                      <StatusBadge status={donation.status} />
                    </td>

                    <td className="px-5 py-4">
                      <button
                        onClick={() => setSelectedDonation(donation)}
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

      {/* Donation Details */}
      {selectedDonation && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={() => setSelectedDonation(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="donation-title"
            className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h2 id="donation-title" className="text-xl font-bold text-gray-900">
                Donation Details
              </h2>
              <button
                onClick={() => setSelectedDonation(null)}
                className="rounded-lg px-3 py-1 text-xl text-gray-400 hover:bg-gray-100"
                aria-label="Close"
              >
                ×
              </button>
            </div>

            <div className="mt-6 space-y-4">
              <Detail label="Donation ID" value={selectedDonation.id} />
              <Detail label="Product" value={selectedDonation.listing?.title} />
              <Detail label="Donor" value={selectedDonation.donor?.full_name} />
              <Detail label="Donor Email" value={selectedDonation.donor?.email} />
              <Detail label="Donor Phone" value={selectedDonation.donor?.phone} />
              <Detail label="NGO" value={selectedDonation.ngo?.name} />
              <Detail label="Status" value={selectedDonation.status} />
              <Detail
                label="Created"
                value={new Date(selectedDonation.created_at).toLocaleString()}
              />
              <Detail label="Notes" value={selectedDonation.notes} />
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              {selectedDonation.status === "pending" && (
                <button
                  disabled={processingId === selectedDonation.id}
                  onClick={() =>
                    void updateDonationStatus(selectedDonation, "approved")
                  }
                  className="flex-1 rounded-xl bg-emerald-700 px-4 py-3 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-50"
                >
                  Approve
                </button>
              )}

              {selectedDonation.status === "approved" && (
                <button
                  disabled={processingId === selectedDonation.id}
                  onClick={() =>
                    void updateDonationStatus(selectedDonation, "completed")
                  }
                  className="flex-1 rounded-xl bg-emerald-700 px-4 py-3 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-50"
                >
                  Mark Completed
                </button>
              )}

              {!["completed", "cancelled"].includes(selectedDonation.status) && (
                <button
                  disabled={processingId === selectedDonation.id}
                  onClick={() =>
                    void updateDonationStatus(selectedDonation, "cancelled")
                  }
                  className="rounded-xl border border-red-200 px-4 py-3 text-sm font-semibold text-red-600 hover:bg-red-50 disabled:opacity-50"
                >
                  Cancel
                </button>
              )}
            </div>

            <button
              onClick={() => setSelectedDonation(null)}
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
  const normalized = (status || "unknown").toLowerCase();

  const styles: Record<string, string> = {
    pending: "bg-amber-50 text-amber-700",
    approved: "bg-blue-50 text-blue-700",
    completed: "bg-emerald-50 text-emerald-700",
    cancelled: "bg-red-50 text-red-700",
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
