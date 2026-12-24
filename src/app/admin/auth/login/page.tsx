import { Suspense } from "react";
import AdminLoginForm from "./AdminLoginForm";

export default function AdminLoginPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#F4F7F5]">
          <p className="text-sm font-medium text-[#075C43]">
            Loading admin login...
          </p>
        </div>
      }
    >
      <AdminLoginForm />
    </Suspense>
  );
}