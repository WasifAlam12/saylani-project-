
"use client";

import { useState } from "react";
import AdminSidebar from "./AdminSidebar";
import AdminTopbar from "./AdminTopbar";

export default function AdminShell({
  children,
  email,
}: {
  children: React.ReactNode;
  email: string;
}) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[#F5F7F6]">
      <AdminSidebar
        mobileOpen={mobileOpen}
        closeMobile={() => setMobileOpen(false)}
      />

      <div className="min-h-screen lg:pl-[260px]">
        <AdminTopbar
          email={email}
          onMenuClick={() => setMobileOpen(true)}
        />

        <main className="mx-auto w-full max-w-[1600px] p-4 md:p-7 lg:p-8">
          {children}
        </main>

        <footer className="border-t border-gray-200 bg-white px-6 py-5 text-center text-xs text-gray-400">
          © {new Date().getFullYear()} ReUse by View Corp. Admin Control Center.
        </footer>
      </div>
    </div>
  );
}
