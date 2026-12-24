
import Link from "next/link";

export default function MyListingsPage() {
  return (
    <main className="min-h-screen bg-[#F5F7F6] px-4 py-12 text-[#17221D]">
      <div className="mx-auto flex min-h-[75vh] max-w-xl items-center justify-center">
        <div className="w-full rounded-3xl border border-[#E5EAE7] bg-white p-8 text-center shadow-sm sm:p-12">
          <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-2xl bg-[#E8F5EE] text-[#087F5B]">
            <svg viewBox="0 0 24 24" fill="none" className="h-10 w-10" stroke="currentColor" strokeWidth="1.7">
              <path d="M3 7.5 12 3l9 4.5v9L12 21l-9-4.5v-9Z" />
              <path d="m3.5 7.5 8.5 4.3 8.5-4.3M12 12v9" />
            </svg>
          </div>

          <p className="mb-3 inline-flex rounded-full bg-amber-50 px-4 py-1.5 text-xs font-bold text-amber-700">
            Feature Coming Soon
          </p>

          <h1 className="text-3xl font-bold tracking-tight">My Listings</h1>
          <p className="mx-auto mt-3 max-w-sm text-sm leading-6 text-[#718078]">
            Your personal listing management experience is coming soon.
            You will be able to manage, edit and track all your listed items here.
          </p>

          <div className="mt-8 space-y-3 rounded-2xl bg-[#F5F7F6] p-5 text-left">
            {["View all your listings", "Edit or remove your items", "Track listing approval status"].map((item) => (
              <div key={item} className="flex items-center gap-3 text-sm text-[#526158]">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#E8F5EE] text-[#087F5B]">✓</span>
                {item}
              </div>
            ))}
          </div>

          <Link href="/user/my-listings" className="mt-8 inline-flex rounded-xl bg-[#087F5B] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#075C43]">
            Manage Listings
          </Link>

          <div className="mt-8 text-xs font-medium text-[#87938C]">
            ReUse — Sell Fair. Donate Direct. Zero Middlemen.
          </div>
        </div>
      </div>
    </main>
  );
}
