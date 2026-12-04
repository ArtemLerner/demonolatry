import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

const SESSION_SECRET = process.env.SESSION_SECRET || "";
const SESSION_MAX_AGE = 60 * 60 * 8; // 8 hours

const signingKey = SESSION_SECRET
  ? new TextEncoder().encode(SESSION_SECRET)
  : null;

export interface SessionPayload {
  userId: string;
  email: string;
  role: string;
  exp?: number;
}

const sessionCookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "strict" as const,
  path: "/",
  maxAge: SESSION_MAX_AGE,
} as const;

export async function createSession(user: {
  id: string;
  email: string;
  role: string;
}): Promise<string> {
  if (!signingKey) {
    throw new Error("SESSION_SECRET environment variable is required");
  }
  const token = await new SignJWT({ userId: user.id, email: user.email, role: user.role })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(Math.floor(Date.now() / 1000) + SESSION_MAX_AGE)
    .sign(signingKey);

  const cookieStore = await cookies();
  cookieStore.set("session", token, sessionCookieOptions);

  return token;
}

export async function getSession(): Promise<SessionPayload | null> {
  if (!signingKey) return null;
  const cookieStore = await cookies();
  const token = cookieStore.get("session")?.value;
  if (!token) return null;

  try {
    const { payload } = await jwtVerify(token, signingKey);
    return payload as unknown as SessionPayload;
  } catch {
    return null;
  }
}

export async function requireAdmin() {
  const session = await getSession();
  if (!session) {
    redirect("/adm-7xK9mP2vR8qW3zL1/login");
  }
  return session;
}

export async function destroySession() {
  const cookieStore = await cookies();
  cookieStore.set("session", "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: 0,
  });
}
