
"use client";

import { useState, type ReactNode } from "react";
import UserSidebar from "@/components/user/UserSidebar";
import UserTopbar from "@/components/user/UserTopbar";

type UserShellProps = {
  children: ReactNode;
  email?: string;
};

export default function UserShell({
  children,
  email = "",
}: UserShellProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[#F5F7F6]">
      {/* Desktop Sidebar */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[255px] border-r border-gray-100 bg-white lg:block">
        <UserSidebar />
      </aside>

      {/* Mobile Sidebar */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            aria-label="Close navigation"
            onClick={() => setMobileOpen(false)}
            className="absolute inset-0 bg-black/40"
          />

          <aside className="absolute inset-y-0 left-0 w-[280px] max-w-[85vw] shadow-2xl">
            <div className="flex h-full flex-col">
              <div className="flex items-center justify-end border-b border-gray-100 bg-white px-4 py-3">
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  aria-label="Close menu"
                  className="flex h-9 w-9 items-center justify-center rounded-lg text-xl text-gray-500 hover:bg-gray-100"
                >
                  ×
                </button>
              </div>

              <div className="min-h-0 flex-1">
                <UserSidebar onNavigate={() => setMobileOpen(false)} />
              </div>
            </div>
          </aside>
        </div>
      )}

      {/* Main Application */}
      <div className="min-h-screen lg:pl-[255px]">
        <UserTopbar
          email={email}
          onMenuClick={() => setMobileOpen(true)}
        />

        <main className="mx-auto w-full max-w-[1600px] p-4 sm:p-6 lg:p-8">
          {children}
        </main>

        <footer className="border-t border-gray-100 px-6 py-5 text-center text-xs text-gray-400">
          © {new Date().getFullYear()} ReUse by View Corp. Sell Fair. Donate Direct.
        </footer>
      </div>
    </div>
  );
}
