import type { NextRequest } from "next/server";
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

// ── Mock environment ─────────────────────────────────────────────────────────
const origEnv = process.env;

beforeEach(() => {
  process.env = { ...origEnv };
  process.env.SESSION_SECRET = "test-secret-key-for-testing-only";
  process.env.RESEND_API_KEY = "re_test_key";
  process.env.NOWPAYMENTS_API_KEY = "test-api-key";
  process.env.NOWPAYMENTS_IPN_SECRET = "test-ipn-secret";
  process.env.NEXT_PUBLIC_SITE_URL = "http://localhost:3000";
});

afterEach(() => {
  process.env = origEnv;
  vi.restoreAllMocks();
});

// ── Mock Supabase service role ──────────────────────────────────────────────
// Chain: .from().select().eq().single()  → .single() returns Promise<{data,error>}
// Chain: .from().select().order()        → .order() returns Promise<{data,error>}
// Chain: .from().insert()                → .insert() returns Promise<{data,error>}
// Chain: .from().update().eq()           → await → {error: undefined}
// Chain: .from().upsert()                → .upsert() returns Promise<{error}>
const mockSupabase = {
  from: vi.fn(() => mockSupabase),
  select: vi.fn(() => mockSupabase),
  eq: vi.fn(() => mockSupabase),
  single: vi.fn(),
  insert: vi.fn(),
  update: vi.fn(() => mockSupabase),
  upsert: vi.fn(),
  order: vi.fn(),
  limit: vi.fn(() => mockSupabase),
};

vi.mock("@/lib/supabase/server", () => ({
  createSupabaseServiceRole: vi.fn(() => mockSupabase),
  createSupabaseServer: vi.fn(() => mockSupabase),
}));

// ── Mock Resend ─────────────────────────────────────────────────────────────
const mockEmails = { send: vi.fn().mockResolvedValue({ data: {}, error: null }) };

vi.mock("@/lib/resend", () => ({
  getResend: vi.fn(() => ({ emails: mockEmails })),
  getFromEmail: vi.fn(() => "hello@example.com"),
  getAdminEmail: vi.fn(() => "admin@example.com"),
}));

// ── Mock payment providers ──────────────────────────────────────────────────
const mockCryptoProvider = {
  name: "crypto",
  verifyWebhook: vi.fn(),
  createPayment: vi.fn(),
};

vi.mock("@/lib/payment", () => ({
  getProvider: vi.fn((name: string) => {
    if (name === "crypto") return mockCryptoProvider;
    if (name === "manual") return { name: "manual", verifyWebhook: vi.fn() };
    throw new Error(`Unknown payment provider: ${name}`);
  }),
  listProviders: vi.fn(() => [{ name: "manual" }]),
  isProviderAvailable: vi.fn((name: string) => name === "manual"),
}));

// ── Mock rate limiter ───────────────────────────────────────────────────────
vi.mock("@/lib/rate-limit", () => ({
  rateLimit: vi.fn(() => ({ allowed: true, remaining: 59, resetAt: 0 })),
}));

// ── Mock Next.js headers ────────────────────────────────────────────────────
vi.mock("next/headers", () => ({
  headers: vi.fn(() => ({
    get: vi.fn((key: string) => {
      if (key === "x-forwarded-for") return "127.0.0.1";
      if (key === "x-real-ip") return undefined;
      if (key === "referer") return undefined;
      if (key === "user-agent") return "test-agent";
      return null;
    }),
  })),
}));

// ── Mock auth for CSV export tests ──────────────────────────────────────────
vi.mock("@/lib/auth", () => ({
  getSession: vi.fn(),
}));

// ── Import routes after mocks ───────────────────────────────────────────────
import { POST as webhookPOST } from "@/app/api/payments/webhook/route";
import { GET as csvExportGET } from "@/app/api/admin/exports/bookings/route";
import { getSession } from "@/lib/auth";

const mockGetSession = vi.mocked(getSession);

function makeRequest(body: unknown, headersInit: Record<string, string> = {}): Request {
  return new Request("http://localhost:3000/api/payments/webhook?provider=crypto", {
    method: "POST",
    body: typeof body === "string" ? body : JSON.stringify(body),
    headers: {
      "content-type": "application/json",
      "x-ipn-signature": "test-signature",
      ...headersInit,
    },
  });
}

function resetSupabaseMocks() {
  vi.mocked(mockSupabase.from).mockReturnValue(mockSupabase);
  vi.mocked(mockSupabase.select).mockReturnValue(mockSupabase);
  vi.mocked(mockSupabase.eq).mockReturnValue(mockSupabase);
  vi.mocked(mockSupabase.single).mockResolvedValue({ data: null, error: null });
  vi.mocked(mockSupabase.insert).mockResolvedValue({ data: null, error: null });
  vi.mocked(mockSupabase.update).mockReturnValue(mockSupabase);
  vi.mocked(mockSupabase.upsert).mockResolvedValue({ error: null });
  vi.mocked(mockSupabase.order).mockResolvedValue({ data: null, error: null });
  vi.mocked(mockSupabase.limit).mockReturnValue(mockSupabase);
}

// Booking data used by most tests
const bookingData = {
  id: "booking_1",
  external_id: "pay_123",
  price_cents: 7500,
  status: "awaiting_payment",
  service_key: "consultation",
  timezone: "UTC",
  scheduled_at: "2026-12-01T10:00:00Z",
  leads: { email: "client@example.com", name: "Client" },
};

function mockBookingFound(dataOverride: Partial<typeof bookingData> = {}) {
  // First .single() = idempotency check on payments table → no existing payment
  // Second .single() = booking lookup on bookings table → booking found
  vi.mocked(mockSupabase.single)
    .mockResolvedValueOnce({ data: null, error: null })
    .mockResolvedValue({ data: { ...bookingData, ...dataOverride }, error: null });
}

function mockBookingNotFound() {
  vi.mocked(mockSupabase.single)
    .mockResolvedValueOnce({ data: null, error: null })
    .mockResolvedValueOnce({ data: null, error: { code: "PGRST116" } });
}

describe("POST /api/payments/webhook", () => {
  beforeEach(() => {
    resetSupabaseMocks();
    vi.mocked(mockCryptoProvider.verifyWebhook).mockResolvedValue({
      externalId: "pay_123",
      status: "paid",
      idempotencyKey: "pay_123",
      amountCents: 7500,
    });
    vi.mocked(mockEmails.send).mockResolvedValue({ data: {}, error: null });
  });

  it("returns 400 when provider is missing", async () => {
    const req = new Request("http://localhost:3000/api/payments/webhook", {
      method: "POST",
      body: JSON.stringify({}),
      headers: { "content-type": "application/json" },
    });

    const res = await webhookPOST(req as NextRequest);
    const json = await res.json();

    expect(res.status).toBe(400);
    expect(json.error).toBe("Missing provider");
  });

  it("returns 400 for unknown provider", async () => {
    const req = new Request(
      "http://localhost:3000/api/payments/webhook?provider=unknown",
      {
        method: "POST",
        body: JSON.stringify({}),
        headers: { "content-type": "application/json" },
      }
    );

    const res = await webhookPOST(req as NextRequest);
    const json = await res.json();

    expect(res.status).toBe(400);
    expect(json.error).toBe("Unknown provider");
  });

  it("returns 400 when signature verification fails", async () => {
    vi.mocked(mockCryptoProvider.verifyWebhook).mockRejectedValue(
      new Error("Invalid NOWPayments IPN signature")
    );

    const req = makeRequest({ payment_id: "pay_123" });
    const res = await webhookPOST(req as NextRequest);
    const json = await res.json();

    expect(res.status).toBe(400);
    expect(json.error).toBe("Invalid signature");
  });

  it("returns 404 when booking not found by external_id", async () => {
    mockBookingNotFound();

    const req = makeRequest({ payment_id: "pay_999", payment_status: "finished" });
    const res = await webhookPOST(req as NextRequest);
    const json = await res.json();

    expect(res.status).toBe(404);
    expect(json.error).toBe("Booking not found");
  });

  it("returns 409 when paid amount does not match booking price", async () => {
    mockBookingFound();
    vi.mocked(mockCryptoProvider.verifyWebhook).mockResolvedValue({
      externalId: "pay_123",
      status: "paid",
      idempotencyKey: "pay_123",
      amountCents: 5000, // mismatch: expected 7500
    });

    const req = makeRequest({ payment_id: "pay_123", payment_status: "finished" });
    const res = await webhookPOST(req as NextRequest);
    const json = await res.json();

    expect(res.status).toBe(409);
    expect(json.error).toBe("Amount does not match booking price");
  });

  it("returns 200 and skips when booking already in target status (idempotent)", async () => {
    mockBookingFound({ status: "paid" });

    const req = makeRequest({ payment_id: "pay_123", payment_status: "finished" });
    const res = await webhookPOST(req as NextRequest);
    const json = await res.json();

    expect(res.status).toBe(200);
    expect(json.ok).toBe(true);
    expect(json.skipped).toBe(true);
  });

  it("processes a valid paid webhook and updates booking + payment + sends emails", async () => {
    mockBookingFound();

    const req = makeRequest({ payment_id: "pay_123", payment_status: "finished" });
    const res = await webhookPOST(req as NextRequest);
    const json = await res.json();

    expect(res.status).toBe(200);
    expect(json.ok).toBe(true);

    // Booking should be updated to paid
    expect(mockSupabase.update).toHaveBeenCalled();
    const updateCalls = mockSupabase.update.mock.calls as unknown[][];
    const updateCall = updateCalls[0]?.[0];
    expect(updateCall).toMatchObject({ status: "paid", paid_at: expect.any(String) });

    // Payment record should be upserted with idempotency key
    expect(mockSupabase.upsert).toHaveBeenCalled();
    const upsertCall = mockSupabase.upsert.mock.calls[0][0];
    expect(upsertCall.external_id).toBe("pay_123");
    expect(upsertCall.idempotency_key).toBe("pay_123");
    expect(upsertCall.status).toBe("paid");

    // Client and admin emails should be sent
    expect(mockEmails.send).toHaveBeenCalledTimes(2);
  });

  it("maps NOWPayments statuses: finished → paid", async () => {
    mockBookingFound();

    vi.mocked(mockCryptoProvider.verifyWebhook).mockResolvedValue({
      externalId: "pay_123",
      status: "paid",
      idempotencyKey: "pay_123",
      amountCents: 7500,
    });

    const req = makeRequest({ payment_id: "pay_123", payment_status: "finished" });
    const res = await webhookPOST(req as NextRequest);

    expect(res.status).toBe(200);
  });

  it("maps NOWPayments statuses: failed → cancelled", async () => {
    mockBookingFound();

    vi.mocked(mockCryptoProvider.verifyWebhook).mockResolvedValue({
      externalId: "pay_123",
      status: "cancelled",
      idempotencyKey: "pay_123",
      amountCents: 7500,
    });

    const req = makeRequest({ payment_id: "pay_123", payment_status: "failed" });
    const res = await webhookPOST(req as NextRequest);

    expect(res.status).toBe(200);
    const updateCalls = mockSupabase.update.mock.calls as unknown[][];
    const updateCall = updateCalls[0]?.[0];
    expect(updateCall).toMatchObject({ status: "cancelled" });
  });

  it("maps NOWPayments statuses: refunded → refunded", async () => {
    mockBookingFound({ status: "paid" });

    vi.mocked(mockCryptoProvider.verifyWebhook).mockResolvedValue({
      externalId: "pay_123",
      status: "refunded",
      idempotencyKey: "pay_123",
      amountCents: 7500,
    });

    const req = makeRequest({ payment_id: "pay_123", payment_status: "refunded" });
    const res = await webhookPOST(req as NextRequest);

    expect(res.status).toBe(200);
    const updateCalls = mockSupabase.update.mock.calls as unknown[][];
    const updateCall = updateCalls[0]?.[0];
    expect(updateCall).toMatchObject({ status: "refunded" });
  });
});

describe("GET /api/admin/exports/bookings", () => {
  beforeEach(() => {
    resetSupabaseMocks();
    mockGetSession.mockResolvedValue(null);
  });

  it("returns 401 when no session", async () => {
    const res = await csvExportGET();
    expect(res.status).toBe(401);
  });

  it("returns CSV when authorized with session", async () => {
    mockGetSession.mockResolvedValue({
      userId: "admin_1",
      email: "admin@example.com",
      role: "admin",
    });

    vi.mocked(mockSupabase.order).mockResolvedValue({
      data: [
        {
          id: "booking_1",
          leads: { name: "Test Client", email: "test@example.com", phone: "+1234567890" },
          service_key: "consultation",
          price_cents: 7500,
          status: "paid",
          scheduled_at: "2026-12-01T10:00:00Z",
          timezone: "UTC",
          external_id: "pay_123",
          provider: "crypto",
          paid_at: "2026-12-01T11:00:00Z",
          created_at: "2026-12-01T09:00:00Z",
        },
      ],
      error: null,
    });

    const res = await csvExportGET();
    expect(res.status).toBe(200);
    const text = await res.text();
    expect(text).toContain("booking_id");
    expect(text).toContain("booking_1");
    expect(text).toContain("test@example.com");
    expect(res.headers.get("Content-Type")).toContain("text/csv");
  });
});
