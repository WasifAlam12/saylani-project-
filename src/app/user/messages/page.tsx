
import Link from "next/link";

export default function MessagesPage() {
  return (
    <main className="min-h-screen bg-[#F5F7F6] px-4 py-10 text-[#17221D] sm:px-6">
      <div className="mx-auto flex min-h-[75vh] max-w-xl items-center justify-center">
        <div className="w-full rounded-3xl border border-[#E5EAE7] bg-white p-8 text-center shadow-sm sm:p-12">

          <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-2xl bg-[#E8F5EE] text-[#087F5B]">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
              className="h-10 w-10"
            >
              <path d="M21 11.5a8.5 8.5 0 0 1-8.5 8.5 9 9 0 0 1-4-.9L3 21l1.9-5.5a9 9 0 0 1-.9-4A8.5 8.5 0 0 1 12.5 3H13a8.5 8.5 0 0 1 8 8v.5Z" />
              <path d="M8 10h8M8 14h5" />
            </svg>
          </div>

          <span className="inline-flex rounded-full bg-amber-50 px-4 py-1.5 text-xs font-bold text-amber-700">
            Feature Coming Soon
          </span>

          <h1 className="mt-5 text-3xl font-bold tracking-tight">
            Messages
          </h1>

          <p className="mx-auto mt-3 max-w-sm text-sm leading-6 text-[#718078]">
            Connect directly with buyers and sellers. Our messaging
            experience is currently under development.
          </p>

          <div className="mt-8 space-y-4 rounded-2xl bg-[#F5F7F6] p-5 text-left">
            {[
              "Chat with buyers and sellers",
              "Ask questions about listed items",
              "Discuss prices and pickup details",
              "Receive new message notifications",
            ].map((item) => (
              <div key={item} className="flex items-center gap-3 text-sm text-[#526158]">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#E8F5EE] text-[#087F5B]">
                  ✓
                </span>
                {item}
              </div>
            ))}
          </div>

          <Link
            href="/user/explore"
            className="mt-8 inline-flex rounded-xl bg-[#087F5B] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#075C43]"
          >
            Explore Listings
          </Link>

          <div className="mt-8 text-xs font-medium text-[#87938C]">
            ReUse — Sell Fair. Donate Direct. Zero Middlemen.
          </div>
        </div>
      </div>
    </main>
  );
}
