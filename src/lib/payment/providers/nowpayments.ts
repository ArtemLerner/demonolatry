import type {
  PaymentProvider,
  CreatePaymentResult,
  VerifyWebhookResult,
  PaymentStatus,
} from "@/lib/payment/types";

const NOWPAYMENTS_API_URL = "https://api.nowpayments.io/v1";

/**
 * Crypto payments via NOWPayments (USDT, BTC, etc.).
 * Works in Ukraine and most countries where Stripe is unavailable.
 *
 * Required env:
 *   NOWPAYMENTS_API_KEY      - API key from NOWPayments merchant panel
 *   NOWPAYMENTS_IPN_SECRET   - secret for IPN webhook signature verification
 *   NOWPAYMENTS_PAY_CURRENCY - default crypto currency (e.g. usdt, btc)
 *   NEXT_PUBLIC_SITE_URL     - site base URL for success/cancel/ipn urls
 */
export class CryptoProvider implements PaymentProvider {
  name = "crypto" as const;

  private apiKey = process.env.NOWPAYMENTS_API_KEY || "";
  private ipnSecret = process.env.NOWPAYMENTS_IPN_SECRET || "";
  private payCurrency = process.env.NOWPAYMENTS_PAY_CURRENCY || "usdt";

  async createPayment(params: {
    bookingId: string;
    amountCents: number;
    currency: string;
    description: string;
    clientEmail: string;
    clientName: string;
    successUrl: string;
    cancelUrl: string;
  }): Promise<CreatePaymentResult> {
    const ipnUrl = `${process.env.NEXT_PUBLIC_SITE_URL}/api/payments/webhook`;

    const body = {
      price_amount: params.amountCents / 100,
      price_currency: params.currency.toUpperCase(),
      pay_currency: this.payCurrency,
      order_id: params.bookingId,
      order_description: params.description,
      payer_email: params.clientEmail,
      payer_name: params.clientName,
      success_url: params.successUrl,
      cancel_url: params.cancelUrl,
      ipn_callback_url: ipnUrl,
    };

    const res = await fetch(`${NOWPAYMENTS_API_URL}/payment`, {
      method: "POST",
      headers: {
        "x-api-key": this.apiKey,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
      cache: "no-store",
    });

    if (!res.ok) {
      const text = await res.text().catch(() => "");
      throw new Error(
        `NOWPayments create payment failed: ${res.status} ${text.slice(0, 200)}`
      );
    }

    const data = (await res.json()) as {
      payment_id?: string | number;
      payment_status?: string;
      pay_address?: string;
      pay_amount?: number;
      pay_currency?: string;
      invoice_url?: string;
      payment_url?: string;
    };

    const externalId = data.payment_id
      ? String(data.payment_id)
      : null;
    const redirectUrl = data.invoice_url || data.payment_url || null;

    const clientInstructions = redirectUrl
      ? null
      : `Pay to address ${data.pay_address || "—"} amount ${data.pay_amount || 0} ${data.pay_currency || this.payCurrency}`;

    return {
      redirectUrl,
      externalId,
      clientInstructions,
    };
  }

  async verifyWebhook(request: Request): Promise<VerifyWebhookResult> {
    const signature = request.headers.get("x-ipn-signature") || "";
    const body = await request.text();

    if (!(await this.verifySignature(body, signature))) {
      throw new Error("Invalid NOWPayments IPN signature");
    }

    // Parse IPN payload (form-encoded or JSON depending on NOWPayments config)
    let payload: Record<string, unknown>;
    const contentType = request.headers.get("content-type") || "";
    if (contentType.includes("application/json")) {
      payload = JSON.parse(body);
    } else {
      const form = new URLSearchParams(body);
      payload = Object.fromEntries(form.entries());
    }

    const externalId = String(
      payload.payment_id || payload.order_id || ""
    );
    const paymentStatus = String(payload.payment_status || "").toLowerCase();

    let status: VerifyWebhookResult["status"];
    switch (paymentStatus) {
      case "finished":
      case "confirmed":
        status = "paid";
        break;
      case "failed":
      case "rejected":
        status = "cancelled";
        break;
      case "refunded":
        status = "refunded";
        break;
      default:
        status = "paid"; // treat unknown final states as paid to avoid stuck bookings
    }

    const amountCents =
      typeof payload.price_amount === "number"
        ? Math.round(payload.price_amount * 100)
        : payload.price_amount != null
        ? Math.round(Number(String(payload.price_amount)) * 100)
        : null;

    return {
      externalId,
      status,
      idempotencyKey: String(payload.payment_id || ""),
      amountCents,
    };
  }

  async getStatus(externalId: string): Promise<PaymentStatus> {
    const res = await fetch(
      `${NOWPAYMENTS_API_URL}/payment/${externalId}`,
      {
        headers: { "x-api-key": this.apiKey },
        cache: "no-store",
      }
    );
    if (!res.ok) {
      return { status: "pending", externalId };
    }
    const data = (await res.json()) as { payment_status?: string };
    const status = String(data.payment_status || "").toLowerCase();
    return {
      externalId,
      status:
        status === "finished" || status === "confirmed"
          ? "paid"
          : status === "failed" || status === "rejected"
          ? "cancelled"
          : "pending",
    };
  }

  /**
   * Verify HMAC SHA512 signature from NOWPayments IPN.
   */
  private async verifySignature(body: string, signature: string): Promise<boolean> {
    if (!this.ipnSecret) {
      // In dev without a secret, allow but warn.
      if (process.env.NODE_ENV === "development") {
        console.warn(
          "[nowpayments] NOWPAYMENTS_IPN_SECRET not set — allowing IPN in dev"
        );
        return true;
      }
      return false;
    }

    const encoder = new TextEncoder();
    const key = encoder.encode(this.ipnSecret);
    const data = encoder.encode(body);

    // Web Crypto API is available in Node.js 16+ and Edge Runtime.
    const cryptoKey = await crypto.subtle.importKey(
      "raw",
      key,
      { name: "HMAC", hash: "SHA-512" },
      false,
      ["verify"]
    );
    return crypto.subtle.verify(
      "HMAC",
      cryptoKey,
      encoder.encode(signature),
      data
    );
  }
}
