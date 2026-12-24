"use client";

import { useState } from "react";
import { adminLogin } from "@/action/auth/admin-login";

export default function AdminLoginPage() {
  const [showPassword, setShowPassword] = useState(false);

  return (
    <main className="min-h-screen flex items-center justify-center bg-[#F4F7F5] px-4 py-10">
      <div className="w-full max-w-md">

        <div className="text-center mb-8">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#075C43] text-3xl font-bold text-white shadow-lg">
            R
          </div>

          <h1 className="text-3xl font-bold text-[#15372A]">
            ReUse Admin
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            Secure Administration Portal
          </p>
        </div>

        <div className="rounded-3xl border border-gray-100 bg-white p-8 shadow-xl">
          <h2 className="text-2xl font-bold text-gray-900">
            Welcome Back
          </h2>

          <p className="mt-2 mb-7 text-sm text-gray-500">
            Sign in to manage your ReUse platform.
          </p>

          <form action={adminLogin} className="space-y-5">

            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-700">
                Admin Email
              </label>

              <input
                type="email"
                name="email"
                placeholder="admin@example.com"
                autoComplete="username"
                required
                className="h-12 w-full rounded-xl border border-gray-200 bg-gray-50 px-4 text-sm outline-none focus:border-[#087F5B] focus:ring-4 focus:ring-emerald-50"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-700">
                Password
              </label>

              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  required
                  className="h-12 w-full rounded-xl border border-gray-200 bg-gray-50 px-4 pr-16 text-sm outline-none focus:border-[#087F5B] focus:ring-4 focus:ring-emerald-50"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-semibold text-[#087F5B]"
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="h-12 w-full rounded-xl bg-[#075C43] text-sm font-bold text-white shadow-md transition hover:bg-[#064B37] active:scale-[0.98]"
            >
              Sign In to Admin Panel
            </button>

          </form>

          <div className="mt-7 border-t border-gray-100 pt-5 text-center">
            <p className="text-xs text-gray-400">
              Authorized administrators only.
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