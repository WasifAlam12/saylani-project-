
"use server";

import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

type RegisterState = {
  error: string;
  success: string;
};

export async function registerAction(
  _prevState: RegisterState,
  formData: FormData
): Promise<RegisterState> {
  const fail = (message: string): RegisterState => ({
    error: message,
    success: "",
  });

  const fullName = String(formData.get("full_name") ?? "").trim();
  const username = String(formData.get("username") ?? "").trim().toLowerCase();
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const phone = String(formData.get("phone") ?? "").trim();
  const city = String(formData.get("city") ?? "").trim();
  const area = String(formData.get("area") ?? "").trim();

  const accountType = String(formData.get("account_type") ?? "");
  const password = String(formData.get("password") ?? "");
  const confirmPassword = String(formData.get("confirm_password") ?? "");
  const terms = formData.get("terms");

  const organizationName = String(
    formData.get("organization_name") ?? ""
  ).trim();

  const registrationNumber = String(
    formData.get("registration_number") ?? ""
  ).trim();

  // VALIDATION
  if (!fullName || !username || !email || !phone || !city || !area) {
    return fail("Please complete all required fields.");
  }

  if (!/^[a-z0-9_]{3,24}$/.test(username)) {
    return fail("Username must be 3–24 characters (letters, numbers and underscores).");
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return fail("Please enter a valid email address.");
  }

  if (password.length < 8) {
    return fail("Password must contain at least 8 characters.");
  }

  if (password !== confirmPassword) {
    return fail("Passwords do not match.");
  }

  if (terms !== "accepted") {
    return fail("Please accept the Terms and Privacy Policy.");
  }

  if (!["individual", "ngo"].includes(accountType)) {
    return fail("Invalid account type.");
  }

  if (
    accountType === "ngo" &&
    (!organizationName || !registrationNumber)
  ) {
    return fail("Please provide your NGO details.");
  }

  // SUPABASE CONFIG
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;

  const key =
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  if (!url || !key) {
    return fail("Supabase configuration is missing.");
  }

  const cookieStore = await cookies();

  const supabase = createServerClient(url, key, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value, options }) => {
          cookieStore.set(name, value, options);
        });
      },
    },
  });

  // CREATE AUTH USER
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        full_name: fullName,
        username,
        account_type: accountType,
        phone,
        city,
        area,
        organization_name:
          accountType === "ngo" ? organizationName : null,
        registration_number:
          accountType === "ngo" ? registrationNumber : null,
      },
    },
  });

  if (error) {
    return fail(error.message);
  }

  if (!data.user || !data.session) {
    return fail(
      "Account created but login session is missing. Turn OFF Confirm email in Supabase."
    );
  }

  // SAVE PROFILE
  const profileData = {
    id: data.user.id,
    full_name: fullName,
    username,
    email,
    phone,
    city,
    area,
    account_type: accountType,
    organization_name: accountType === "ngo" ? organizationName : null,
    registration_number:
      accountType === "ngo" ? registrationNumber : null,
    verification_status: accountType === "ngo" ? "pending" : "unverified",
  };

  const { error: profileError } = await supabase
    .from("profiles")
    .upsert(profileData, { onConflict: "id" });

  if (profileError) {
    console.error("PROFILE ERROR:", {
      message: profileError.message,
      code: profileError.code,
      details: profileError.details,
      hint: profileError.hint,
    });

    return fail(
      `Profile Error (${profileError.code}): ${profileError.message}`
    );
  }

  // SUCCESS
  redirect("/user/dashboard");
}
