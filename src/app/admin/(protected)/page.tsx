"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

type RecentListing = {
  id: string;
  title: string;
  status: string;
  listing_type: string;
  created_at: string;
};

type Counts = {
  users: number;
  listings: number;
  pendingListings: number;
  donations: number;
  ngos: number;
  pendingNgos: number;
  complaints: number;
  ads: number;
};

export default function AdminDashboard() {
  const [loading, setLoading] = useState(true);
  const [adminEmail, setAdminEmail] = useState<string>("Loading...");
  const [error, setError] = useState<string | null>(null);
  const [recentListings, setRecentListings] = useState<RecentListing[]>([]);
  const [counts, setCounts] = useState<Counts>({
    users: 0,
    listings: 0,
    pendingListings: 0,
    donations: 0,
    ngos: 0,
    pendingNgos: 0,
    complaints: 0,
    ads: 0,
  });

  useEffect(() => {
    let active = true;

    async function loadDashboard() {
      try {
        const supabase = createClient();

        const {
          data: { user },
        } = await supabase.auth.getUser();

        if (!active) return;

        setAdminEmail(user?.email ?? "Admin (Demo Mode)");

        const [
          users,
          listings,
          pendingListings,
          donations,
          ngos,
          pendingNgos,
          complaints,
          ads,
          recentResult,
        ] = await Promise.all([
          supabase.from("profiles").select("*", { count: "exact", head: true }),
          supabase.from("listings").select("*", { count: "exact", head: true }),
          supabase
            .from("listings")
            .select("*", { count: "exact", head: true })
            .eq("status", "pending"),
          supabase.from("donations").select("*", { count: "exact", head: true }),
          supabase.from("ngos").select("*", { count: "exact", head: true }),
          supabase
            .from("ngos")
            .select("*", { count: "exact", head: true })
            .eq("verification_status", "pending"),
          supabase
            .from("complaints")
            .select("*", { count: "exact", head: true })
            .eq("status", "open"),
          supabase
            .from("sponsored_ads")
            .select("*", { count: "exact", head: true }),
          supabase
            .from("listings")
            .select("id,title,status,listing_type,created_at")
            .order("created_at", { ascending: false })
            .limit(5),
        ]);

        if (!active) return;

        setCounts({
          users: users.count ?? 0,
          listings: listings.count ?? 0,
          pendingListings: pendingListings.count ?? 0,
          donations: donations.count ?? 0,
          ngos: ngos.count ?? 0,
          pendingNgos: pendingNgos.count ?? 0,
          complaints: complaints.count ?? 0,
          ads: ads.count ?? 0,
        });

        setRecentListings((recentResult.data as RecentListing[]) ?? []);
      } catch (err) {
        if (!active) return;
        console.error("Failed to load admin dashboard:", err);
        setError("Could not load live stats from Supabase. Showing zeros.");
      } finally {
        if (active) setLoading(false);
      }
    }

    loadDashboard();

    return () => {
      active = false;
    };
  }, []);

  const stats = [
    { title: "Total Users", value: counts.users, note: "Registered accounts", icon: "♙" },
    { title: "Total Listings", value: counts.listings, note: "All product listings", icon: "▣" },
    { title: "Pending Listings", value: counts.pendingListings, note: "Awaiting moderation", icon: "◷" },
    { title: "Donations", value: counts.donations, note: "Donation records", icon: "♡" },
    { title: "Registered NGOs", value: counts.ngos, note: "NGO accounts", icon: "⌂" },
    { title: "NGO Verification", value: counts.pendingNgos, note: "Awaiting review", icon: "✓" },
    { title: "Open Complaints", value: counts.complaints, note: "Require attention", icon: "⚑" },
    { title: "Sponsored Ads", value: counts.ads, note: "Campaign records", icon: "◈" },
  ];

  return (
    <div className="space-y-8">
      <section className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <p className="text-sm text-emerald-700 font-semibold">
            Welcome back, Administrator
          </p>
          <h2 className="text-3xl font-bold tracking-tight mt-1">
            Dashboard Overview
          </h2>
          <p className="text-sm text-gray-500 mt-2">
            Monitor your ReUse marketplace from one place.
          </p>
        </div>

        <div className="rounded-xl bg-white border border-gray-200 px-4 py-3">
          <p className="text-xs text-gray-400">Admin account</p>
          <p className="text-sm font-semibold mt-1">{adminEmail}</p>
        </div>
      </section>

      {error && (
        <div className="rounded-xl bg-amber-50 border border-amber-200 px-4 py-3 text-sm text-amber-800">
          {error}
        </div>
      )}

      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <div
            key={stat.title}
            className="bg-white rounded-2xl border border-[#E5ECE7] p-5 hover:shadow-md transition"
          >
            <div className="flex justify-between items-center">
              <p className="text-sm text-gray-500">{stat.title}</p>
              <span className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center text-xl">
                {stat.icon}
              </span>
            </div>
            <p className="text-3xl font-bold mt-5">
              {loading ? "…" : stat.value}
            </p>
            <p className="text-xs text-gray-400 mt-1">{stat.note}</p>
          </div>
        ))}
      </section>

      <section className="grid grid-cols-1 xl:grid-cols-3 gap-5">
        <div className="xl:col-span-2 bg-white border border-[#E5ECE7] rounded-2xl overflow-hidden">
          <div className="p-5 border-b border-gray-100 flex justify-between items-center">
            <div>
              <h3 className="font-bold">Recent Listings</h3>
              <p className="text-xs text-gray-400 mt-1">
                Latest products submitted to ReUse
              </p>
            </div>
            <Link
              href="/admin/listings"
              className="text-sm font-semibold text-emerald-700"
            >
              View all →
            </Link>
          </div>

          {loading ? (
            <div className="p-10 text-center text-sm text-gray-400">
              Loading recent listings...
            </div>
          ) : recentListings.length === 0 ? (
            <div className="p-10 text-center">
              <p className="font-semibold text-gray-600">No listings yet</p>
              <p className="text-sm text-gray-400 mt-2">
                New product submissions will appear here.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-gray-100">
              {recentListings.map((listing) => (
                <div
                  key={listing.id}
                  className="p-4 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="font-semibold text-sm truncate">
                      {listing.title}
                    </p>
                    <p className="text-xs text-gray-400 mt-1">
                      {listing.listing_type} ·{" "}
                      {new Date(listing.created_at).toLocaleDateString()}
                    </p>
                  </div>
                  <span className="text-xs px-3 py-1 rounded-full bg-amber-50 text-amber-700 capitalize">
                    {listing.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-[#0B3829] rounded-2xl p-6 text-white">
          <p className="text-xs uppercase tracking-widest text-emerald-300">
            Admin priorities
          </p>
          <h3 className="text-xl font-bold mt-3">
            Keep the community trusted.
          </h3>
          <p className="text-sm text-emerald-100/70 mt-2 leading-6">
            Review product listings, verify NGO applications and resolve
            community complaints.
          </p>
          <div className="mt-6 space-y-3 text-sm">
            <Link
              href="/admin/listings"
              className="block rounded-xl bg-white/10 hover:bg-white/15 p-3"
            >
              Review pending listings →
            </Link>
            <Link
              href="/admin/ngos"
              className="block rounded-xl bg-white/10 hover:bg-white/15 p-3"
            >
              Verify NGO applications →
            </Link>
            <Link
              href="/admin/complaints"
              className="block rounded-xl bg-white/10 hover:bg-white/15 p-3"
            >
              Review complaints →
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}