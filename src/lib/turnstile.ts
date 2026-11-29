const TURNSTILE_VERIFY_URL = "https://challenges.cloudflare.com/turnstile/v0/siteverify";

export interface TurnstileResult {
  success: boolean;
  errorCodes?: string[];
}

export async function verifyTurnstile(token: string, userIp?: string): Promise<TurnstileResult> {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) {
    // In development without a secret key, allow but log a warning.
    if (process.env.NODE_ENV === "development") {
      console.warn("[turnstile] TURNSTILE_SECRET_KEY not set — allowing request in dev");
      return { success: true };
    }
    return { success: false, errorCodes: ["missing-secret"] };
  }

  const formData = new URLSearchParams();
  formData.set("secret", secret);
  formData.set("response", token);
  if (userIp) formData.set("remoteip", userIp);

  const res = await fetch(TURNSTILE_VERIFY_URL, {
    method: "POST",
    body: formData,
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    cache: "no-store",
  });

  const json = (await res.json()) as { success?: boolean; "error-codes"?: string[] };

  return {
    success: !!json.success,
    errorCodes: json["error-codes"],
  };
}

export const TURNSTILE_SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || "";
