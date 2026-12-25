
export const instant = false;

import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { createClient } from "@/lib/supabase/server";

type Listing = {
  id: string;
  seller_id: string;
  title: string;
  description: string | null;
  price: number | null;
  condition: string | null;
  listing_type: string;
  city: string | null;
  area: string | null;
  image_urls: string[] | null;
  created_at: string;
};

type Seller = {
  id: string;
  full_name: string | null;
  username: string | null;
  avatar_url: string | null;
  verification_status: string | null;
};

const navigation = [
  { label: "Home", href: "/user/dashboard", icon: "⌂" },
  { label: "Explore", href: "/user/explore", icon: "⌕" },
  { label: "My Listings", href: "/user/listings/my-listings", icon: "▤" },
  { label: "Saved Items", href: "/user/saved", icon: "♡" },
  { label: "Messages", href: "/user/messages", icon: "✉" },
  { label: "Donations", href: "/user/donations", icon: "♥" },
  { label: "Notifications", href: "/user/notifications", icon: "♧" },
];

const categories = [
  "Furniture",
  "Electronics",
  "Home Appliances",
  "Clothing",
  "Books",
  "Kids & Toys",
];

function formatDate(date: string) {
  const value = new Date(date);

  if (Number.isNaN(value.getTime())) return "Recently";

  return value.toLocaleDateString("en-PK", {
    day: "numeric",
    month: "short",
  });
}

function initials(name: string) {
  return (
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? "")
      .join("") || "U"
  );
}

async function DashboardContent() {
  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    redirect("/auth/login");
  }

  const { data, error } = await supabase
    .from("listings")
    .select(
      "id,seller_id,title,description,price,condition,listing_type,city,area,image_urls,created_at"
    )
    .eq("status", "approved")
    .order("created_at", { ascending: false })
    .limit(30);

  const listings: Listing[] = (data ?? []) as Listing[];

  let sellers: Seller[] = [];

  if (listings.length > 0) {
    const sellerIds = [
      ...new Set(
        listings
          .map((item) => item.seller_id)
          .filter((id): id is string => Boolean(id))
      ),
    ];

    if (sellerIds.length > 0) {
      const { data: sellerData, error: sellerError } = await supabase
        .from("profiles")
        .select(
          "id,full_name,username,avatar_url,verification_status"
        )
        .in("id", sellerIds);

      if (sellerError) {
        console.error(
          "Dashboard seller profiles error:",
          sellerError.message
        );
      } else {
        sellers = (sellerData ?? []) as Seller[];
      }
    }
  }

  const sellerMap = new Map(
    sellers.map((seller) => [seller.id, seller])
  );

  return (
    <div className="min-h-screen bg-[#F5F7F6] pb-16 text-[#17221D] lg:pb-0">
      <div className="mx-auto grid max-w-[1500px] grid-cols-1 gap-6 px-3 sm:px-5 lg:grid-cols-[235px_minmax(0,650px)_290px] lg:gap-8 lg:px-8">

        {/* LEFT SIDEBAR */}
        <aside className="hidden lg:block">
          <div className="sticky top-0 flex h-screen flex-col py-6">
            <Link
              href="/user/dashboard"
              className="flex items-center gap-3 px-3"
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#075C43] text-2xl font-black text-white">
                R
              </div>

              <div>
                <p className="text-2xl font-extrabold tracking-tight text-[#073B2B]">
                  ReUse
                </p>
                <p className="text-[10px] font-medium tracking-widest text-gray-400">
                  SELL FAIR. DONATE DIRECT.
                </p>
              </div>
            </Link>

            <nav className="mt-9 space-y-2">
              {navigation.map((item, index) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-4 rounded-xl px-4 py-3.5 text-[15px] transition ${
                    index === 0
                      ? "bg-[#E8F5EE] font-bold text-[#075C43]"
                      : "font-medium text-gray-600 hover:bg-white hover:text-[#075C43]"
                  }`}
                >
                  <span className="w-6 text-center text-xl">
                    {item.icon}
                  </span>
                  {item.label}
                </Link>
              ))}
            </nav>

            <Link
              href="/user/listings/create"
              className="mt-7 flex items-center justify-center rounded-full bg-[#075C43] px-5 py-4 text-sm font-bold text-white shadow-sm transition hover:bg-[#064B37]"
            >
              + Create Listing
            </Link>

            <div className="mt-auto rounded-2xl border border-[#E1EAE4] bg-white p-4">
              <p className="text-sm font-bold text-[#073B2B]">
                Give things a second life.
              </p>

              <p className="mt-1 text-xs leading-5 text-gray-500">
                Your unused items can make a difference in someone’s life.
              </p>

              <Link
                href="/user/listings/create?type=donation"
                className="mt-3 inline-flex text-xs font-bold text-emerald-700 hover:underline"
              >
                Donate an item →
              </Link>
            </div>

            <Link
              href="/user/profile"
              className="mt-5 flex items-center gap-3 rounded-xl p-3 hover:bg-white"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-100 font-bold text-emerald-800">
                {initials(user.email ?? "User")}
              </div>

              <div className="min-w-0">
                <p className="truncate text-sm font-bold text-gray-800">
                  My Account
                </p>
                <p className="truncate text-xs text-gray-500">
                  {user.email}
                </p>
              </div>
            </Link>
          </div>
        </aside>

        {/* CENTER FEED */}
        <main className="min-w-0 border-x-0 border-gray-200 lg:border-x">
          <header className="sticky top-0 z-20 border-b border-gray-200 bg-white/90 px-4 py-4 backdrop-blur-md">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-xl font-extrabold text-[#17221D]">
                  Home Feed
                </h1>
                <p className="mt-0.5 text-xs text-gray-500">
                  Discover what your community is sharing.
                </p>
              </div>

              <Link
                href="/user/notifications"
                aria-label="Notifications"
                className="flex h-10 w-10 items-center justify-center rounded-full bg-gray-100 text-xl text-gray-700 hover:bg-emerald-50 hover:text-emerald-700"
              >
                ♧
              </Link>
            </div>
          </header>

          {/* COMPOSER */}
          <section className="border-b border-gray-200 bg-white p-4 sm:p-5">
            <div className="flex gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-lg font-bold text-emerald-800">
                {initials(user.email ?? "User")}
              </div>

              <div className="min-w-0 flex-1">
                <Link
                  href="/user/listings/create"
                  className="block rounded-2xl border border-gray-200 bg-[#F8FAF9] px-4 py-3.5 text-sm text-gray-500 transition hover:border-emerald-300 hover:bg-emerald-50/40"
                >
                  What would you like to sell or donate?
                </Link>

                <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap gap-2">
                    <Link
                      href="/user/listings/create"
                      className="rounded-full bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-800 hover:bg-emerald-100"
                    >
                      ＋ Sell
                    </Link>

                    <Link
                      href="/user/listings/create?type=donation"
                      className="rounded-full bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-800 hover:bg-emerald-100"
                    >
                      ♡ Donate
                    </Link>
                  </div>

                  <Link
                    href="/user/listings/create"
                    className="rounded-full bg-[#075C43] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#064B37]"
                  >
                    Post
                  </Link>
                </div>
              </div>
            </div>
          </section>

          {/* FEED INTRO */}
          <div className="flex items-center justify-between border-b border-gray-200 bg-white px-5 py-4">
            <div>
              <h2 className="text-sm font-bold text-gray-900">
                Community Feed
              </h2>
              <p className="mt-0.5 text-xs text-gray-500">
                Latest approved listings from ReUse members
              </p>
            </div>

            <Link
              href="/user/explore"
              className="text-xs font-bold text-emerald-700 hover:underline"
            >
              Explore all →
            </Link>
          </div>

          {/* FEED POSTS */}
          {error ? (
            <div className="m-4 rounded-2xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">
              Feed load nahi ho saki. Database connection aur listings
              table ke columns check karein.
            </div>
          ) : listings.length === 0 ? (
            <div className="m-4 rounded-2xl border border-dashed border-gray-300 bg-white px-6 py-16 text-center">
              <div className="text-5xl">📦</div>

              <h2 className="mt-4 text-lg font-bold text-gray-900">
                The community is just getting started
              </h2>

              <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-gray-500">
                No approved listings are available yet. Share the first useful
                item with your community.
              </p>

              <Link
                href="/user/listings/create"
                className="mt-5 inline-flex rounded-full bg-[#075C43] px-6 py-3 text-sm font-bold text-white hover:bg-[#064B37]"
              >
                Create a Listing
              </Link>
            </div>
          ) : (
            <div className="divide-y divide-gray-200">
              {listings.map((item) => {
                const seller = sellerMap.get(item.seller_id);
                const sellerName = seller?.full_name || "ReUse Member";

                const isDonation =
                  item.listing_type === "donation" ||
                  item.listing_type === "direct_donate";

                const image = item.image_urls?.[0];

                return (
                  <article
                    key={item.id}
                    className="bg-white px-4 py-5 transition hover:bg-[#FCFDFC] sm:px-5"
                  >
                    <div className="flex gap-3">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full bg-emerald-100 text-sm font-bold text-emerald-800">
                        {seller?.avatar_url ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={seller.avatar_url}
                            alt={sellerName}
                            loading="lazy"
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          initials(sellerName)
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                          <span className="text-sm font-bold text-gray-900">
                            {sellerName}
                          </span>

                          {seller?.verification_status === "verified" && (
                            <span
                              title="Verified account"
                              className="flex h-4 w-4 items-center justify-center rounded-full bg-emerald-600 text-[10px] font-bold text-white"
                            >
                              ✓
                            </span>
                          )}

                          {seller?.username && (
                            <span className="text-xs text-gray-500">
                              @{seller.username}
                            </span>
                          )}

                          <span className="text-xs text-gray-400">·</span>

                          <span className="text-xs text-gray-400">
                            {formatDate(item.created_at)}
                          </span>
                        </div>

                        <div className="mt-1 flex flex-wrap items-center gap-2">
                          <span
                            className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${
                              isDonation
                                ? "bg-emerald-100 text-emerald-800"
                                : "bg-gray-100 text-gray-700"
                            }`}
                          >
                            {isDonation ? "DONATION" : "FOR SALE"}
                          </span>

                          <span className="text-xs text-gray-500">
                            {[item.area, item.city]
                              .filter(Boolean)
                              .join(", ") || "Location not provided"}
                          </span>
                        </div>

                        <Link
                          href={`/user/listings/${item.id}`}
                          className="mt-3 block"
                        >
                          <h3 className="text-base font-bold text-gray-900 hover:text-emerald-800">
                            {item.title}
                          </h3>

                          {item.description && (
                            <p className="mt-1 whitespace-pre-line text-sm leading-6 text-gray-600">
                              {item.description}
                            </p>
                          )}
                        </Link>

                        {image && (
                          <Link
                            href={`/user/listings/${item.id}`}
                            className="mt-3 block overflow-hidden rounded-2xl border border-gray-200 bg-gray-50"
                          >
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={image}
                              alt={item.title}
                              loading="lazy"
                              className="max-h-[430px] w-full object-cover"
                            />
                          </Link>
                        )}

                        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                          <div>
                            {isDonation ? (
                              <p className="text-base font-extrabold text-emerald-700">
                                Free Donation
                              </p>
                            ) : (
                              <p className="text-lg font-extrabold text-[#075C43]">
                                PKR{" "}
                                {Number(item.price ?? 0).toLocaleString("en-PK")}
                              </p>
                            )}

                            {item.condition && (
                              <p className="mt-0.5 text-xs capitalize text-gray-500">
                                Condition: {item.condition.replaceAll("_", " ")}
                              </p>
                            )}
                          </div>

                          <Link
                            href={`/user/listings/${item.id}`}
                            className="rounded-full bg-[#075C43] px-5 py-2.5 text-xs font-bold text-white transition hover:bg-[#064B37]"
                          >
                            View Item
                          </Link>
                        </div>

                        <div className="mt-4 flex flex-wrap items-center gap-5 border-t border-gray-100 pt-3 text-xs font-medium text-gray-500">
                          <Link
                            href={`/user/listings/${item.id}`}
                            className="hover:text-emerald-700"
                          >
                            ♡ View & Save
                          </Link>

                          <Link
                            href={`/user/listings/${item.id}`}
                            className="hover:text-emerald-700"
                          >
                            ↗ Share Item
                          </Link>

                          <Link
                            href={`/user/listings/${item.id}`}
                            className="hover:text-emerald-700"
                          >
                            ◉ Details
                          </Link>
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          <footer className="border-t border-gray-200 bg-white px-5 py-6 text-center text-xs text-gray-400">
            ReUse · Give Things a Second Life
          </footer>
        </main>

        {/* RIGHT SIDEBAR */}
        <aside className="hidden xl:block">
          <div className="sticky top-0 space-y-5 py-6">

            <form action="/user/explore" className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-lg text-gray-400">
                ⌕
              </span>

              <input
                type="search"
                name="q"
                placeholder="Search ReUse"
                className="h-12 w-full rounded-full border border-gray-200 bg-white pl-11 pr-4 text-sm outline-none transition placeholder:text-gray-400 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
              />
            </form>

            <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white">
              <div className="border-b border-gray-100 px-5 py-4">
                <h2 className="font-bold text-gray-900">
                  Explore Categories
                </h2>

                <p className="mt-1 text-xs text-gray-500">
                  Find what you need.
                </p>
              </div>

              <div className="p-3">
                {categories.map((category) => (
                  <Link
                    key={category}
                    href={`/user/explore?category=${encodeURIComponent(category)}`}
                    className="flex items-center justify-between rounded-xl px-3 py-3 text-sm text-gray-600 transition hover:bg-emerald-50 hover:text-emerald-800"
                  >
                    {category}
                    <span className="text-gray-400">›</span>
                  </Link>
                ))}
              </div>

              <Link
                href="/user/explore"
                className="block border-t border-gray-100 px-5 py-4 text-xs font-bold text-emerald-700 hover:bg-emerald-50"
              >
                Explore marketplace →
              </Link>
            </section>

            <section className="rounded-2xl bg-[#073B2B] p-5 text-white">
              <span className="text-2xl">♡</span>

              <h2 className="mt-3 text-lg font-bold">
                Make a difference.
              </h2>

              <p className="mt-2 text-xs leading-5 text-emerald-100">
                Give useful items a new purpose by donating through verified
                NGOs on ReUse.
              </p>

              <Link
                href="/user/listings/create?type=donation"
                className="mt-4 inline-flex rounded-full bg-white px-4 py-2.5 text-xs font-bold text-[#075C43] hover:bg-emerald-50"
              >
                Donate an Item
              </Link>
            </section>

            <section className="rounded-2xl border border-gray-200 bg-white p-5">
              <h2 className="text-sm font-bold text-gray-900">
                Your ReUse Account
              </h2>

              <div className="mt-3 space-y-1">
                <Link
                  href="/user/profile"
                  className="block rounded-lg px-3 py-2.5 text-sm text-gray-600 hover:bg-gray-50"
                >
                  My Profile
                </Link>

                <Link
                  href="/user/settings"
                  className="block rounded-lg px-3 py-2.5 text-sm text-gray-600 hover:bg-gray-50"
                >
                  Account Settings
                </Link>

                <Link
                  href="/user/listings/my-listings"
                  className="block rounded-lg px-3 py-2.5 text-sm text-gray-600 hover:bg-gray-50"
                >
                  Manage My Listings
                </Link>
              </div>
            </section>

            <p className="px-2 text-[11px] leading-5 text-gray-400">
              About · Community Guidelines · Privacy · Terms
              <br />
              © {new Date().getFullYear()} ReUse
            </p>
          </div>
        </aside>
      </div>

      {/* MOBILE NAVIGATION */}
      <nav className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t border-gray-200 bg-white/95 px-2 py-2 backdrop-blur lg:hidden">
        {[
          { label: "Home", href: "/user/dashboard", icon: "⌂" },
          { label: "Explore", href: "/user/explore", icon: "⌕" },
          { label: "Create", href: "/user/listings/create", icon: "+" },
          { label: "Saved", href: "/user/saved", icon: "♡" },
          { label: "Profile", href: "/user/profile", icon: "♙" },
        ].map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={`flex flex-col items-center gap-1 py-1 text-gray-500 transition hover:text-emerald-700 ${
              item.label === "Home" ? "font-bold text-emerald-700" : ""
            }`}
          >
            <span className="text-xl">{item.icon}</span>
            <span className="text-[10px]">{item.label}</span>
          </Link>
        ))}
      </nav>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#F5F7F6]">
          <p className="text-sm font-semibold text-[#075C43]">
            Loading ReUse Dashboard...
          </p>
        </div>
      }
    >
      <DashboardContent />
    </Suspense>
  );
}
