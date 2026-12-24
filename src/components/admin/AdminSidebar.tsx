
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const navigation = [
  {
    label: "MAIN MENU",
    items: [
      { name: "Overview", href: "/admin", icon: "◫" },
      { name: "Users", href: "/admin/users", icon: "♙" },
      { name: "Listings", href: "/admin/listings", icon: "▣" },
      { name: "Donations", href: "/admin/donations", icon: "♡" },
    ],
  },
  {
    label: "MANAGEMENT",
    items: [
      { name: "NGO Verification", href: "/admin/ngos", icon: "⌂" },
      { name: "Complaints", href: "/admin/complaints", icon: "⚑" },
      { name: "Sponsored Ads", href: "/admin/ads", icon: "◈" },
      { name: "Categories", href: "/admin/categories", icon: "▤" },
    ],
  },
  {
    label: "SYSTEM",
    items: [
      { name: "Notifications", href: "/admin/notifications", icon: "♧" },
      { name: "Activity Logs", href: "/admin/activity-logs", icon: "◷" },
      { name: "Settings", href: "/admin/settings", icon: "⚙" },
    ],
  },
];

export default function AdminSidebar({
  mobileOpen,
  closeMobile,
}: {
  mobileOpen: boolean;
  closeMobile: () => void;
}) {
  const pathname = usePathname();

  return (
    <>
      {mobileOpen && (
        <button
          aria-label="Close navigation"
          onClick={closeMobile}
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-[260px] flex-col bg-[#092D22] text-white transition-transform duration-300 lg:translate-x-0 ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-[76px] items-center gap-3 border-b border-white/10 px-6">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500 text-xl font-black">
            R
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight">ReUse</h1>
            <p className="text-[10px] uppercase tracking-[3px] text-emerald-300">
              Admin Control
            </p>
          </div>
        </div>

        <nav className="flex-1 space-y-7 overflow-y-auto px-4 py-6">
          {navigation.map((group) => (
            <div key={group.label}>
              <p className="mb-3 px-3 text-[10px] font-bold tracking-[2px] text-emerald-400/70">
                {group.label}
              </p>

              <div className="space-y-1">
                {group.items.map((item) => {
                  const active =
                    item.href === "/admin"
                      ? pathname === "/admin"
                      : pathname === item.href ||
                        pathname.startsWith(item.href + "/");

                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={closeMobile}
                      className={`flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition ${
                        active
                          ? "bg-emerald-500 text-white shadow-lg shadow-emerald-950/20"
                          : "text-emerald-50/70 hover:bg-white/10 hover:text-white"
                      }`}
                    >
                      <span className="w-5 text-center text-lg">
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

        <div className="border-t border-white/10 p-4">
          <div className="rounded-xl bg-white/5 p-4">
            <p className="text-xs font-semibold text-emerald-200">
              ReUse Administration
            </p>
            <p className="mt-1 text-[11px] text-white/50">
              Sell Fair. Donate Direct.
            </p>
          </div>
        </div>
      </aside>
    </>
  );
}
