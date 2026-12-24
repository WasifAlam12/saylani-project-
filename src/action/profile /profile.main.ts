
"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

export async function updateProfile(formData: FormData) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const full_name = String(formData.get("full_name") ?? "").trim();
  const username = String(formData.get("username") ?? "")
    .trim()
    .toLowerCase()
    .replace(/^@/, "");

  const phone = String(formData.get("phone") ?? "").trim();
  const city = String(formData.get("city") ?? "").trim();
  const area = String(formData.get("area") ?? "").trim();

  if (
    full_name.length < 2 ||
    full_name.length > 80 ||
    !/^[a-z0-9_]{3,20}$/.test(username) ||
    phone.length > 25 ||
    city.length > 60 ||
    area.length > 80
  ) {
    redirect("/profile?error=validation");
  }

  // Read account type from the database, not from submitted form data.
  const { data: existingProfile, error: profileError } = await supabase
    .from("profiles")
    .select("account_type")
    .eq("id", user.id)
    .maybeSingle();

  if (profileError || !existingProfile) {
    redirect("/profile?error=profile");
  }

  const profileData: Record<string, string | null> = {
    full_name,
    username,
    phone: phone || null,
    city: city || null,
    area: area || null,
  };

  if (existingProfile.account_type === "ngo") {
    const organization_name = String(
      formData.get("organization_name") ?? ""
    ).trim();

    const registration_number = String(
      formData.get("registration_number") ?? ""
    ).trim();

    if (
      organization_name.length < 2 ||
      organization_name.length > 120 ||
      registration_number.length > 80
    ) {
      redirect("/profile?error=validation");
    }

    profileData.organization_name = organization_name;
    profileData.registration_number = registration_number || null;
  }

  const { error } = await supabase
    .from("profiles")
    .update(profileData)
    .eq("id", user.id);

  if (error) {
    // For example, username may already belong to another account.
    redirect(
      error.code === "23505"
        ? "/profile?error=username"
        : "/profile?error=save"
    );
  }

  revalidatePath("/profile");
  redirect("/profile?updated=true");
}
