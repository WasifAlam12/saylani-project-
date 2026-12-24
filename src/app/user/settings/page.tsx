
import Link from "next/link";

const settings = [
  {
    title: "Account Information",
    description: "Manage your personal profile information.",
    href: "/user/profile",
    icon: "👤",
  },
  {
    title: "Privacy & Security",
    description: "Account security and privacy controls.",
    icon: "🔒",
  },
  {
    title: "Notifications",
    description: "Manage your account notifications.",
    href: "/user/notifications",
    icon: "🔔",
  },
];

export default function SettingsPage() {
  return (
    <main className="min-h-screen bg-[#F5F7F6] px-4 py-8 text-[#17221D] sm:px-6">
      <div className="mx-auto max-w-3xl">
        <div className="mb-8">
          <p className="text-sm font-semibold text-[#087F5B]">YOUR ACCOUNT</p>
          <h1 className="mt-2 text-3xl font-bold">Settings</h1>
          <p className="mt-2 text-sm text-[#718078]">
            Manage your ReUse account preferences.
          </p>
        </div>

        <div className="space-y-4">
          {settings.map((item) => {
            const content = (
              <div className="flex items-center gap-4 p-5">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#E8F5EE] text-xl">
                  {item.icon}
                </div>
                <div className="min-w-0 flex-1">
                  <h2 className="font-semibold">{item.title}</h2>
                  <p className="mt-1 text-sm text-[#718078]">{item.description}</p>
                </div>
                {item.href ? (
                  <span className="text-xl text-[#87938C]">›</span>
                ) : (
                  <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700">
                    Coming Soon
                  </span>
                )}
              </div>
            );

            return item.href ? (
              <Link key={item.title} href={item.href} className="block rounded-2xl border border-[#E5EAE7] bg-white transition hover:border-[#A8CDB8] hover:shadow-sm">
                {content}
              </Link>
            ) : (
              <div key={item.title} className="rounded-2xl border border-[#E5EAE7] bg-white">
                {content}
              </div>
            );
          })}
        </div>

        <div className="mt-8 rounded-2xl border border-[#D8E9DE] bg-[#E8F5EE] p-5">
          <h3 className="font-semibold text-[#075C43]">Need help?</h3>
          <p className="mt-1 text-sm text-[#526158]">
            More account controls will be available as ReUse grows.
          </p>
        </div>

        <Link href="/user/dashboard" className="mt-6 inline-flex text-sm font-semibold text-[#087F5B] hover:underline">
          ← Back to Home
        </Link>
      </div>
    </main>
  );
}
