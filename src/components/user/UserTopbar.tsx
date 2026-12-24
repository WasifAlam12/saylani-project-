
"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

type Props = {
  email?: string;
  onMenuClick?: () => void;
};

export default function UserTopbar({
  email = "",
  onMenuClick,
}: Props) {
  const router = useRouter();
  const menuRef = useRef<HTMLDivElement>(null);

  const [menuOpen, setMenuOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [loggingOut, setLoggingOut] = useState(false);
  const [userEmail, setUserEmail] = useState(email);

  useEffect(() => {
    setUserEmail(email);
  }, [email]);

  useEffect(() => {
    function handleOutsideClick(event: MouseEvent) {
      if (
        menuRef.current &&
        !menuRef.current.contains(event.target as Node)
      ) {
        setMenuOpen(false);
      }
    }

    document.addEventListener("mousedown", handleOutsideClick);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
    };
  }, []);

  async function handleSearch(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const query = search.trim();

    if (!query) return;

    router.push(`/explore?q=${encodeURIComponent(query)}`);
  }

  async function handleLogout() {
    if (loggingOut) return;

    setLoggingOut(true);

    try {
      const supabase = createClient();
      const { error } = await supabase.auth.signOut();

      if (error) throw error;

      router.replace("/login");
      router.refresh();
    } catch (error) {
      console.error("Logout failed:", error);
      setLoggingOut(false);
    }
  }

  const initial = userEmail
    ? userEmail.charAt(0).toUpperCase()
    : "U";

  return (
    <header className="sticky top-0 z-30 flex h-[72px] items-center justify-between gap-4 border-b border-gray-100 bg-white/95 px-4 backdrop-blur-md sm:px-6 lg:px-8">
      {/* Left */}
      <div className="flex min-w-0 flex-1 items-center gap-3">
        <button
          type="button"
          onClick={onMenuClick}
          aria-label="Open navigation"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-gray-200 text-xl text-gray-700 hover:bg-gray-50 lg:hidden"
        >
          ☰
        </button>

        {/* Search */}
        <form
          onSubmit={handleSearch}
          className="flex h-11 w-full max-w-[480px] items-center gap-3 rounded-xl border border-gray-200 bg-[#F7F9F8] px-4 transition focus-within:border-emerald-600 focus-within:bg-white"
        >
          <span className="text-xl text-gray-400">⌕</span>

          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search items, categories..."
            className="min-w-0 flex-1 bg-transparent text-sm text-gray-800 outline-none placeholder:text-gray-400"
          />

          <button
            type="submit"
            className="hidden rounded-lg bg-[#075C43] px-3 py-1.5 text-xs font-semibold text-white sm:block"
          >
            Search
          </button>
        </form>
      </div>

      {/* Right */}
      <div className="flex shrink-0 items-center gap-2 sm:gap-4">
        <Link
          href="/notifications"
          aria-label="Notifications"
          className="relative flex h-10 w-10 items-center justify-center rounded-xl text-xl text-gray-600 hover:bg-gray-100"
        >
          ♧
        </Link>

        <div className="relative" ref={menuRef}>
          <button
            type="button"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-expanded={menuOpen}
            className="flex items-center gap-2 rounded-xl p-1.5 hover:bg-gray-50"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#E8F5EE] font-bold text-[#075C43]">
              {initial}
            </div>

            <span className="hidden max-w-[140px] truncate text-sm font-semibold text-gray-700 md:block">
              {userEmail || "My Account"}
            </span>

            <span className="hidden text-xs text-gray-400 sm:block">⌄</span>
          </button>

          {menuOpen && (
            <div className="absolute right-0 top-14 w-64 overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-xl">
              <div className="border-b border-gray-100 px-4 py-4">
                <p className="truncate text-sm font-bold text-gray-900">
                  My Account
                </p>
                <p className="mt-1 truncate text-xs text-gray-400">
                  {userEmail}
                </p>
              </div>

              <div className="p-2">
                <MenuLink
                  href="/profile"
                  label="My Profile"
                  onClick={() => setMenuOpen(false)}
                />

                <MenuLink
                  href="/my-listings"
                  label="My Listings"
                  onClick={() => setMenuOpen(false)}
                />

                <MenuLink
                  href="/purchases"
                  label="My Purchases"
                  onClick={() => setMenuOpen(false)}
                />

                <MenuLink
                  href="/settings"
                  label="Settings"
                  onClick={() => setMenuOpen(false)}
                />
              </div>

              <div className="border-t border-gray-100 p-2">
                <button
                  type="button"
                  onClick={handleLogout}
                  disabled={loggingOut}
                  className="w-full rounded-xl px-3 py-3 text-left text-sm font-semibold text-red-600 hover:bg-red-50 disabled:opacity-50"
                >
                  {loggingOut ? "Signing out..." : "↗ Sign Out"}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

function MenuLink({
  href,
  label,
  onClick,
}: {
  href: string;
  label: string;
  onClick: () => void;
}) {
  return (
    <Link
      href={href}
      onClick={onClick}
      className="block rounded-xl px-3 py-3 text-sm font-medium text-gray-600 hover:bg-[#E8F5EE] hover:text-[#075C43]"
    >
      {label}
    </Link>
  );
}

