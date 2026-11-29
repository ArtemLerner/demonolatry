"use server";

import { createSupabaseServer } from "@/lib/supabase/server";

export async function signupNewsletter(email: string) {
  const supabase = await createSupabaseServer();

  const { error } = await supabase
    .from("newsletter_subscribers")
    .insert([{ email, subscribed: true }]);

  if (error) throw error;
}
