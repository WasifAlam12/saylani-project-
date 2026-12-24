
import Link from "next/link";

export default function DonationsPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#F5F7F6] px-5 py-12 text-[#17221D] [color-scheme:light]">
      <section className="w-full max-w-xl rounded-3xl border border-[#E5EAE7] bg-white px-6 py-12 text-center shadow-sm sm:px-12">

        {/* Icon */}
        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-[#E8F5EE] text-4xl">
          ♡
        </div>

        {/* Label */}
        <p className="mt-7 text-xs font-extrabold uppercase tracking-[0.2em] text-emerald-700">
          ReUse Community
        </p>

        {/* Heading */}
        <h1 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl">
          Donations
        </h1>

        <div className="mt-5 inline-flex rounded-full border border-amber-200 bg-amber-50 px-4 py-2 text-xs font-bold text-amber-700">
          Feature Coming Soon
        </div>

        {/* Description */}
        <p className="mx-auto mt-6 max-w-md text-sm leading-7 text-[#718078]">
          We are working on a better way to connect generous people with
          verified NGOs. Soon, you will be able to donate useful items
          directly and make a meaningful difference in someone's life.
        </p>

        {/* Features preview */}
        <div className="mt-9 space-y-3 text-left">
          {[
            "Donate useful household items",
            "Connect with verified NGOs",
            "Track your donation requests",
            "Make a positive community impact",
          ].map((feature) => (
            <div
              key={feature}
              className="flex items-center gap-3 rounded-xl bg-[#F5F8F6] p-3.5"
            >
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#E0F1E7] text-sm font-bold text-emerald-700">
                ✓
              </span>
              <span className="text-sm font-semibold text-[#526158]">
                {feature}
              </span>
            </div>
          ))}
        </div>

        {/* Action */}
        <Link
          href="/user/dashboard"
          className="mt-9 inline-flex w-full items-center justify-center rounded-xl bg-[#075C43] px-6 py-3.5 text-sm font-bold text-white transition hover:bg-[#064B37]"
        >
          Back to Home
        </Link>

        <p className="mt-6 text-xs text-[#89958E]">
          Sell Fair. Donate Direct. Zero Middlemen.
        </p>
      </section>
    </main>
  );
}
