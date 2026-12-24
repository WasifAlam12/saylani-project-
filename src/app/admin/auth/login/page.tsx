"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { adminLogin } from "@/action/auth/admin-login";

function AdminLoginForm() {
  const searchParams = useSearchParams();
  const error = searchParams.get("error");
  const [showPassword, setShowPassword] = useState(false);

  const errorMessages: Record<string, string> = {
    missing: "Please enter your email and password.",
    invalid: "Invalid email or password.",
    unauthorized: "You are not authorized to access the admin panel.",
  };

  return (
    <main className="min-h-screen bg-[#F4F7F5] flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#075C43] text-white text-3xl font-bold shadow-lg">
            R
          </div>

          <h1 className="text-3xl font-bold tracking-tight text-[#15372A]">
            ReUse Admin
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            Secure administration portal
          </p>
        </div>

        <div className="rounded-3xl border border-gray-100 bg-white p-7 shadow-xl sm:p-9">
          <div className="mb-7">
            <h2 className="text-2xl font-bold text-gray-900">
              Welcome back
            </h2>
            <p className="mt-2 text-sm text-gray-500">
              Sign in to manage your ReUse platform.
            </p>
          </div>

          {error && (
            <div className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {errorMessages[error] || "Something went wrong. Please try again."}
            </div>
          )}

          <form action={adminLogin} className="space-y-5">
            <div>
              <label
                htmlFor="email"
                className="mb-2 block text-sm font-semibold text-gray-700"
              >
                Admin Email
              </label>

              <input
                id="email"
                name="email"
                type="email"
                placeholder="admin@example.com"
                autoComplete="username"
                required
                className="h-12 w-full rounded-xl border border-gray-200 bg-gray-50 px-4 text-sm text-gray-900 outline-none transition focus:border-[#087F5B] focus:bg-white focus:ring-4 focus:ring-emerald-50"
              />
            </div>

            <div>
              <label
                htmlFor="password"
                className="mb-2 block text-sm font-semibold text-gray-700"
              >
                Password
              </label>

              <div className="relative">
                <input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  required
                  className="h-12 w-full rounded-xl border border-gray-200 bg-gray-50 px-4 pr-20 text-sm text-gray-900 outline-none transition focus:border-[#087F5B] focus:bg-white focus:ring-4 focus:ring-emerald-50"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-semibold text-[#087F5B] hover:text-[#064B37]"
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="flex h-12 w-full items-center justify-center rounded-xl bg-[#075C43] px-4 text-sm font-bold text-white shadow-md transition hover:bg-[#064B37] active:scale-[0.98]"
            >
              Sign In to Admin Panel
            </button>
          </form>

          <div className="mt-7 border-t border-gray-100 pt-5 text-center">
            <p className="text-xs leading-5 text-gray-400">
              Authorized administrators only. All access is monitored and
              protected.
            </p>
          </div>
        </div>

        <p className="mt-6 text-center text-xs text-gray-400">
          © {new Date().getFullYear()} ReUse · By View Corp
        </p>
      </div>
    </main>
  );
}

export default function AdminLoginPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center bg-[#F4F7F5]">
          <div className="text-sm font-medium text-[#075C43]">
            Loading admin login...
          </div>
        </main>
      }
    >
      <AdminLoginForm />
    </Suspense>
  );
}