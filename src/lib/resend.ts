import { Resend } from "resend";

let _resend: Resend | null = null;

export function getResend(): Resend {
  if (!_resend) {
    if (!process.env.RESEND_API_KEY) {
      throw new Error("RESEND_API_KEY environment variable is required");
    }
    _resend = new Resend(process.env.RESEND_API_KEY);
  }
  return _resend;
}

function requiredEnv(key: string): string {
  const value = process.env[key];
  if (!value) {
    throw new Error(
      `Environment variable ${key} is required — set it in Vercel / .env (it must be a verified sender in Resend)`
    );
  }
  return value;
}

export function getFromEmail(): string {
  return requiredEnv("FROM_EMAIL");
}

export function getAdminEmail(): string {
  return requiredEnv("ADMIN_EMAIL");
}
