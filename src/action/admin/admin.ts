
"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function adminLogin(formData: FormData) {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  // Empty fields
  if (!email || !password) {
    redirect("/admin/auth/login?error=missing");
  }

  const supabase = await createClient();

  // Verify credentials
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  // Invalid credentials
  if (error || !data.user) {
    redirect("/admin/auth/login?error=invalid");
  }

  // Verify admin role
  if (data.user.app_metadata?.role !== "admin") {
    await supabase.auth.signOut();
    redirect("/admin/auth/login?error=unauthorized");
  }

  // Successful admin login
  redirect("/admin");
}

export async function adminLogout() {
  const supabase = await createClient();

  await supabase.auth.signOut();

  redirect("/admin/auth/login");
}
