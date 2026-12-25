
"use client";

import { useActionState } from "react";
import Link from "next/link";
import { loginAction } from "@/action/auth/login";
import "tailwindcss";

const initialState = {
  error: "",
};

export default function LoginForm() {
  const [state, formAction, isPending] = useActionState(
    loginAction,
    initialState
  );

  return (
    <div className="rounded-lg border border-[#E7ECE9] bg-white p-6 shadow-[0_2px_10px_rgba(0,0,0,0.035)] sm:p-8">
      <div className="mb-6">
        <h2 className="text-xl font-bold tracking-tight text-[#17221D]">
          Welcome back
        </h2>
        <p className="mt-1 text-xs text-[#718078]">
          Sign in to continue to your ReUse account.
        </p>
      </div>

      <form action={formAction} className="space-y-4">
        <div>
          <label
            htmlFor="email"
            className="mb-1.5 block text-xs font-semibold text-[#26352D]"
          >
            Email
          </label>

          <input
            id="email"
            name="email"
            type="email"
            placeholder="Enter email"
            autoComplete="email"
            required
            className="h-11 w-full rounded-md border border-[#E5EAE7] bg-white px-3 text-sm text-[#17221D] outline-none transition placeholder:text-[#A0AAA4] focus:border-[#087F5B] focus:ring-2 focus:ring-[#087F5B]/10"
          />
        </div>

        <div>
          <label
            htmlFor="password"
            className="mb-1.5 block text-xs font-semibold text-[#26352D]"
          >
            Password
          </label>

          <input
            id="password"
            name="password"
            type="password"
            placeholder="Enter password"
            autoComplete="current-password"
            required
            minLength={6}
            className="h-11 w-full rounded-md border border-[#E5EAE7] bg-white px-3 text-sm text-[#17221D] outline-none transition placeholder:text-[#A0AAA4] focus:border-[#087F5B] focus:ring-2 focus:ring-[#087F5B]/10"
          />
        </div>

        {state.error && (
          <div
            role="alert"
            className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700"
          >
            {state.error}
          </div>
        )}

        <button
          type="submit"
          disabled={isPending}
          className="flex h-11 w-full items-center justify-center rounded-md bg-[#087F5B] text-sm font-semibold text-white transition hover:bg-[#075C43] focus:outline-none focus:ring-2 focus:ring-[#087F5B]/30 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isPending ? "Signing in..." : "Log in"}
        </button>
      </form>

      <p className="mt-5 text-center text-xs text-[#718078]">
        New here?{" "}
        <Link
          href="./auth/register"
          className="font-semibold text-[#087F5B] transition hover:text-[#075C43] hover:underline"
        >
          Create an account
        </Link>
      </p>
    </div>
  );
}
