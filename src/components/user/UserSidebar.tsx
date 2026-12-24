
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const navigation = [
  {
    label: "Marketplace",
    items: [
      { name: "Home", href: "/dashboard", icon: "⌂" },
      { name: "Explore", href: "/explore", icon: "⌕" },
      { name: "My Listings", href: "/my-listings", icon: "▤" },
      { name: "Create Listing", href: "/listings/create", icon: "+" },
    ],
  },
  {
    label: "My Activity",
    items: [
      { name: "My Purchases", href: "/purchases", icon: "🛍" },
      { name: "Donations", href: "/donations", icon: "♡" },
      { name: "Saved Items", href: "/saved", icon: "▱" },
      { name: "Messages", href: "/messages", icon: "✉" },
      { name: "Notifications", href: "/notifications", icon: "♧" },
    ],
  },
];

type Props = {
  onNavigate?: () => void;
};

export default function UserSidebar({ onNavigate }: Props) {
  const pathname = usePathname();

  const isActive = (href: string) =>
    href === "/dashboard"
      ? pathname === href
      : pathname === href || pathname.startsWith(`${href}/`);

  return (
    <aside className="flex h-full w-full flex-col bg-white">
      <div className="border-b border-gray-100 px-6 py-6">
        <Link href="/dashboard" onClick={onNavigate} className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#075C43] text-xl font-black text-white">
            R
          </div>
          <div>
            <h1 className="text-xl font-extrabold tracking-tight text-[#073B2B]">
              ReUse
            </h1>
            <p className="text-[11px] text-gray-400">Community Marketplace</p>
          </div>
        </Link>
      </div>

      <nav className="flex-1 space-y-7 overflow-y-auto px-4 py-6">
        {navigation.map((group) => (
          <div key={group.label}>
            <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[0.15em] text-gray-400">
              {group.label}
            </p>

            <div className="space-y-1">
              {group.items.map((item) => {
                const active = isActive(item.href);

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={onNavigate}
                    className={`flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold transition ${
                      active
                        ? "bg-[#E8F5EE] text-[#075C43]"
                        : "text-gray-600 hover:bg-gray-50 hover:text-[#075C43]"
                    }`}
                  >
                    <span className="flex h-6 w-6 items-center justify-center text-lg">
                      {item.icon}
                    </span>
                    {item.name}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="border-t border-gray-100 p-4">
        <Link
          href="/profile"
          onClick={onNavigate}
          className={`flex items-center gap-3 rounded-xl p-3 transition ${
            isActive("/profile")
              ? "bg-[#E8F5EE] text-[#075C43]"
              : "text-gray-600 hover:bg-gray-50"
          }`}
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#E8F5EE] font-bold text-[#075C43]">
            U
          </div>
          <div className="min-w-0">
            <p className="text-sm font-bold">My Profile</p>
            <p className="text-xs text-gray-400">Account settings</p>
          </div>
        </Link>

        <Link
          href="/settings"
          onClick={onNavigate}
          className="mt-1 flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold text-gray-600 hover:bg-gray-50"
        >
          <span className="text-lg">⚙</span>
          Settings
        </Link>
      </div>
    </aside>
  );
}
