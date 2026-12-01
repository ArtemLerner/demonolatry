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

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY ?? "";
  const isConfigured =
    Boolean(supabaseUrl) &&
    Boolean(serviceRoleKey) &&
    !supabaseUrl.includes("your-project") &&
    !serviceRoleKey.includes("your-") &&
    !serviceRoleKey.includes("0x");

  if (!isConfigured) {
    redirect(
      "/admin/login?error=not_configured&message=" +
        encodeURIComponent(
          "Админка ещё не настроена. Нужно задать переменные окружения Supabase (NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY), развернуть схему базы данных (supabase/schema.sql + supabase/migrations/002_payments.sql) и создать администратора через scripts/seed.ts."
        )
    );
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
