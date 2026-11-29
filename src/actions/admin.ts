"use server";

import { compare } from "bcryptjs";
import { createSupabaseServiceRole } from "@/lib/supabase/server";
import { createSession, destroySession } from "@/lib/auth";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export async function login(formData: FormData) {
  "use server";
  const email = String(formData.get("email") || "").trim().toLowerCase();
  const password = String(formData.get("password") || "");

  if (!email || !password) {
    redirect("/admin/login?error=missing");
  }

  const supabase = createSupabaseServiceRole();
  const { data: user, error } = await supabase
    .from("admin_users")
    .select("id, email, password_hash, role")
    .eq("email", email)
    .single();

  if (error || !user) {
    redirect("/admin/login?error=invalid");
  }

  const valid = await compare(password, user.password_hash);
  if (!valid) {
    redirect("/admin/login?error=invalid");
  }

  await createSession({
    id: user.id,
    email: user.email,
    role: user.role,
  });

  redirect("/admin/dashboard");
}

export async function logout() {
  "use server";
  const cookieStore = await cookies();
  cookieStore.set("session", "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
  redirect("/admin/login");
}
