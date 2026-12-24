
"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { adminLogin } from "@/action/admin/admin";

export default function AdminLoginPage() {
  const searchParams = useSearchParams();
  const error = searchParams.get("error");
  const [showPassword, setShowPassword] = useState(false);

  const messages: Record<string, string> = {
    missing: "Please enter your email and password.",
    invalid: "Invalid email or password. Please try again.",
    unauthorized: "This account does not have admin access.",
  };

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#F3F7F4] px-4 py-10">

      {/* Background decoration */}
      <div className="pointer-events-none absolute -left-32 -top-32 h-96 w-96 rounded-full bg-[#DCEFE4] blur-3xl" />
      <div className="pointer-events-none absolute -bottom-40 -right-32 h-96 w-96 rounded-full bg-[#D9EDE3] blur-3xl" />

      <div className="relative w-full max-w-[440px]">

        {/* Brand */}
        <div className="mb-8 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-[20px] bg-[#075C43] shadow-lg shadow-[#075C43]/20">
            <span className="text-3xl font-black text-white">R</span>
          </div>

          <h1 className="mt-5 text-[28px] font-extrabold tracking-tight text-[#17221D]">
            ReUse <span className="text-[#087F5B]">Admin</span>
          </h1>

          <p className="mt-2 text-sm text-[#718078]">
            Administration and management portal
          </p>
        </div>

        {/* Login Card */}
        <div className="rounded-[24px] border border-[#E3EAE5] bg-white p-6 shadow-[0_20px_60px_-20px_rgba(7,59,43,0.16)] sm:p-9">

          <div className="mb-7">
            <div className="flex items-center gap-2">
              <div className="h-2 w-2 rounded-full bg-[#16A36A]" />
              <span className="text-xs font-bold uppercase tracking-[0.16em] text-[#087F5B]">
                Secure access
              </span>
            </div>

            <h2 className="mt-3 text-xl font-bold text-[#17221D]">
              Welcome back
            </h2>

            <p className="mt-1 text-sm leading-6 text-[#718078]">
              Sign in using your authorized administrator account.
            </p>
          </div>

          {/* Error */}
          {error && messages[error] && (
            <div
              role="alert"
              className="mb-6 flex gap-3 rounded-xl border border-red-100 bg-red-50 p-4"
            >
              <span className="mt-0.5 text-red-600">!</span>
              <p className="text-sm font-medium leading-5 text-red-700">
                {messages[error]}
              </p>
            </div>
          )}

          <form action={adminLogin} className="space-y-5">

            {/* Email */}
            <div>
              <label
                htmlFor="email"
                className="mb-2 block text-sm font-semibold text-[#26352C]"
              >
                Admin email
              </label>

              <input
                id="email"
                name="email"
                type="email"
                autoComplete="username"
                required
                placeholder="admin@example.com"
                className="h-12 w-full rounded-xl border border-[#E1E8E3] bg-[#FCFDFC] px-4 text-sm text-[#17221D] outline-none transition placeholder:text-[#A0AAA3] hover:border-[#B9CCC0] focus:border-[#087F5B] focus:bg-white focus:ring-4 focus:ring-[#087F5B]/10"
              />
            </div>

            {/* Password */}
            <div>
              <div className="mb-2 flex items-center justify-between">
                <label
                  htmlFor="password"
                  className="text-sm font-semibold text-[#26352C]"
                >
                  Password
                </label>
              </div>

              <div className="relative">
                <input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  required
                  placeholder="Enter admin password"
                  className="h-12 w-full rounded-xl border border-[#E1E8E3] bg-[#FCFDFC] px-4 pr-16 text-sm text-[#17221D] outline-none transition placeholder:text-[#A0AAA3] hover:border-[#B9CCC0] focus:border-[#087F5B] focus:bg-white focus:ring-4 focus:ring-[#087F5B]/10"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md px-2 py-1 text-xs font-semibold text-[#718078] transition hover:bg-[#F0F5F1] hover:text-[#075C43] focus:outline-none focus:ring-2 focus:ring-[#087F5B]/30"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
            </div>

            {/* Submit */}
            <button
              type="submit"
              className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#075C43] px-4 text-sm font-bold text-white shadow-md shadow-[#075C43]/15 transition duration-200 hover:-translate-y-0.5 hover:bg-[#064A37] hover:shadow-lg hover:shadow-[#075C43]/20 active:translate-y-0 focus:outline-none focus:ring-4 focus:ring-[#087F5B]/20"
            >
              Secure Admin Login
              <span aria-hidden="true">→</span>
            </button>
          </form>

          {/* Security note */}
          <div className="mt-7 flex items-start gap-3 rounded-xl bg-[#F4F8F5] p-4">
            <span className="text-[#087F5B]">◆</span>
            <p className="text-xs leading-5 text-[#718078]">
              This portal is restricted to authorized ReUse administrators.
              All access is subject to account permissions.
            </p>
          </div>
        </div>

        {/* Footer */}
        <footer className="mt-7 text-center">
          <p className="text-xs font-medium text-[#718078]">
            ReUse by View Corp
          </p>
          <p className="mt-1 text-[11px] text-[#9AA69E]">
            Sell Fair. Donate Direct. Zero Middlemen.
          </p>
        </footer>

      </div>
    </main>
  );
}
