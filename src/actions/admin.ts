"use server";

import { compare } from "bcryptjs";
import { createSupabaseServiceRole } from "@/lib/supabase/server";
import { createSession } from "@/lib/auth";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { rateLimit } from "@/lib/rate-limit";
import { createHash } from "crypto";

async function getClientIP(): Promise<string | undefined> {
  const h = await headers();
  const forwarded = h.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  const real = h.get("x-real-ip");
  if (real) return real;
  return undefined;
}

function sha256(input: string): string {
  return createHash("sha256").update(input).digest("hex");
}

export async function login(formData: FormData) {
  "use server";
  const email = String(formData.get("email") || "").trim().toLowerCase();
  const password = String(formData.get("password") || "");
  const accessKey = String(formData.get("admin_access_key") || "");

  const keyParam = accessKey ? `?key=${encodeURIComponent(accessKey)}` : "";

  const loginUrl = (error: string, message?: string) => {
    let url = `/adm-7xK9mP2vR8qW3zL1/login${keyParam}?error=${error}`;
    if (message) {
      url += `&message=${encodeURIComponent(message)}`;
    }
    return url;
  };

  if (!email || !password) {
    redirect(loginUrl("missing"));
  }

  // Rate limit per IP (10 login attempts per 10 minutes)
  const ip = await getClientIP();
  if (ip) {
    const ipHash = sha256(ip);
    const limit = rateLimit(`login:${ipHash}`, 10, 10 * 60 * 1000);
    if (!limit.allowed) {
      redirect(loginUrl("rate_limited"));
    }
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
      loginUrl(
        "not_configured",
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
    redirect(loginUrl("invalid"));
  }

  const valid = await compare(password, user.password_hash);
  if (!valid) {
    redirect(loginUrl("invalid"));
  }

  await createSession({
    id: user.id,
    email: user.email,
    role: user.role,
  });

  redirect(`/adm-7xK9mP2vR8qW3zL1/dashboard${keyParam}`);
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
  redirect("/adm-7xK9mP2vR8qW3zL1/login");
}
