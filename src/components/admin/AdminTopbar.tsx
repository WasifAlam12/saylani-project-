
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function AdminTopbar({
  email,
  onMenuClick,
}: {
  email: string;
  onMenuClick: () => void;
}) {
  const [profileOpen, setProfileOpen] = useState(false);
  const router = useRouter();

  const initials = email
    ? email.slice(0, 1).toUpperCase()
    : "A";

  return (
    <header className="sticky top-0 z-30 flex h-[76px] items-center justify-between border-b border-gray-200 bg-white/95 px-4 backdrop-blur md:px-8">
      <div className="flex items-center gap-4">
        <button
          onClick={onMenuClick}
          className="rounded-lg border border-gray-200 p-2 text-xl text-gray-700 lg:hidden"
          aria-label="Open navigation"
        >
          ☰
        </button>

        <div>
          <p className="text-sm font-semibold text-gray-800">
            ReUse Administration
          </p>
          <p className="hidden text-xs text-gray-400 sm:block">
            Platform management center
          </p>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <div className="hidden text-right sm:block">
          <p className="text-xs font-semibold text-gray-800">
            Administrator
          </p>
          <p className="max-w-[180px] truncate text-[11px] text-gray-400">
            {email}
          </p>
        </div>

        <div className="relative">
          <button
            onClick={() => setProfileOpen(!profileOpen)}
            className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-700 font-bold text-white"
            aria-label="Admin profile menu"
          >
            {initials}
          </button>

          {profileOpen && (
            <div className="absolute right-0 top-12 w-52 rounded-xl border border-gray-200 bg-white p-2 shadow-xl">
              <p className="truncate px-3 py-2 text-xs text-gray-500">
                {email}
              </p>

              <button
                onClick={() => router.push("/admin/settings")}
                className="w-full rounded-lg px-3 py-2 text-left text-sm hover:bg-gray-50"
              >
                Settings
              </button>

              <button
                onClick={() => router.push("/dashboard")}
                className="w-full rounded-lg px-3 py-2 text-left text-sm hover:bg-gray-50"
              >
                User Dashboard
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
