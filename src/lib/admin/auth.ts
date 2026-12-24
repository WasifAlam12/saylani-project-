import "server-only";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function requireAdmin() {
  const supabase = await createClient();

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    redirect("/admin/auth/login");
  }

  const role = user.app_metadata?.role;

  if (role !== "admin") {
    redirect("/dashboard");
  }

  return { supabase, user };
}