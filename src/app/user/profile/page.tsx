
import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export default async function ProfilePage() {
  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) redirect("/login");

  const { data: profile, error } = await supabase
    .from("profiles")
    .select(
      "full_name, username, phone, city, area, account_type, organization_name, verification_status"
    )
    .eq("id", user.id)
    .maybeSingle();

  if (error) {
    return (
      <main className="min-h-screen bg-[#F5F7F6] px-4 py-12">
        <div className="mx-auto max-w-xl rounded-2xl border border-red-200 bg-white p-8 text-center">
          <h1 className="text-xl font-bold text-[#17221D]">Unable to load profile</h1>
          <p className="mt-2 text-sm text-red-600">{error.message}</p>
          <Link href="/user/dashboard" className="mt-5 inline-block text-sm font-semibold text-[#087F5B]">
            Back to Home
          </Link>
        </div>
      </main>
    );
  }

  const fields = [
    ["Full Name", profile?.full_name],
    ["Username", profile?.username ? `@${profile.username}` : null],
    ["Email", user.email],
    ["Phone", profile?.phone],
    ["City", profile?.city],
    ["Area", profile?.area],
    ["Account Type", profile?.account_type],
    ...(profile?.account_type === "ngo"
      ? [["Organization", profile?.organization_name] as [string, string | null]]
      : []),
  ] as [string, string | null][];

  const verification = profile?.verification_status || "not submitted";

  return (
    <main className="min-h-screen bg-[#F5F7F6] px-4 py-8 text-[#17221D] sm:px-6">
      <div className="mx-auto max-w-3xl">
        <div className="mb-8">
          <p className="text-sm font-semibold text-[#087F5B]">YOUR ACCOUNT</p>
          <h1 className="mt-2 text-3xl font-bold">My Profile</h1>
          <p className="mt-2 text-sm text-[#718078]">
            View your personal information and account details.
          </p>
        </div>

        {!profile && (
          <div className="mb-5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
            Your profile record has not been created yet. Please complete your profile.
          </div>
        )}

        <section className="rounded-2xl border border-[#E5EAE7] bg-white p-6 shadow-sm sm:p-8">
          <div className="flex flex-col gap-4 border-b border-[#E5EAE7] pb-6 sm:flex-row sm:items-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#E8F5EE] text-2xl font-bold text-[#087F5B]">
              {(profile?.full_name || user.email || "U").charAt(0).toUpperCase()}
            </div>
            <div className="flex-1">
              <h2 className="text-xl font-bold">
                {profile?.full_name || "Your Name"}
              </h2>
              <p className="mt-1 text-sm text-[#718078]">
                {user.email}
              </p>
            </div>
            <span className="w-fit rounded-full bg-[#E8F5EE] px-3 py-1.5 text-xs font-semibold capitalize text-[#087F5B]">
              {verification}
            </span>
          </div>

          <div className="grid gap-5 pt-6 sm:grid-cols-2">
            {fields.map(([label, value]) => (
              <div key={label} className="rounded-xl bg-[#F5F7F6] p-4">
                <p className="text-xs font-medium text-[#87938C]">{label}</p>
                <p className="mt-2 break-words text-sm font-semibold capitalize text-[#17221D]">
                  {value || "Not provided"}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/profile" className="rounded-xl bg-[#087F5B] px-5 py-3 text-sm font-semibold text-white hover:bg-[#075C43]">
              Edit Profile
            </Link>
            <Link href="/user/settings" className="rounded-xl border border-[#E5EAE7] px-5 py-3 text-sm font-semibold text-[#526158] hover:bg-[#F5F7F6]">
              Settings
            </Link>
          </div>
        </section>

        <Link href="/user/dashboard" className="mt-6 inline-flex text-sm font-semibold text-[#087F5B] hover:underline">
          ← Back to Home
        </Link>
      </div>
    </main>
  );
}
