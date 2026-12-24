
import type { ReactNode } from "react";
import { Suspense } from "react";
import { requireAdmin } from "@/lib/admin/auth";
import AdminShell from "@/components/admin/AdminShell";

export default function ProtectedAdminLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#F5F7F6]">
          <p className="text-sm text-gray-500">Loading admin panel...</p>
        </div>
      }
    >
      <ProtectedContent>{children}</ProtectedContent>
    </Suspense>
  );
}

async function ProtectedContent({ children }: { children: ReactNode }) {
  const { user } = await requireAdmin();

  return (
    <AdminShell email={user.email ?? "Administrator"}>
      {children}
    </AdminShell>
  );
}
