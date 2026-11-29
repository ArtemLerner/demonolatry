export type PaymentProviderName = "crypto" | "manual";

export interface CreatePaymentResult {
  /**
   * URL to redirect the client to complete payment (crypto invoice, etc.).
   * For manual provider this can be null — client stays on success page
   * awaiting manual approval.
   */
  redirectUrl: string | null;
  /**
   * External reference from the provider (invoice id, etc.).
   */
  externalId: string | null;
  /**
   * Human-readable instructions shown to the client after redirect fails
   * or as a fallback.
   */
  clientInstructions: string | null;
}

export interface VerifyWebhookResult {
  /** Provider booking reference stored in `externalId` */
  externalId: string;
  /** New status: "paid" | "cancelled" | "refunded" */
  status: "paid" | "cancelled" | "refunded";
  /** Idempotency key from the provider, if any */
  idempotencyKey: string | null;
  /** Raw amount paid (minor units) */
  amountCents: number | null;
}

export interface PaymentStatus {
  status: "pending" | "awaiting_payment" | "paid" | "cancelled" | "refunded" | "completed";
  externalId: string | null;
}

/**
 * Every payment provider implements this interface.
 * Adding a new provider = implement this interface + register it.
 */
export interface PaymentProvider {
  name: PaymentProviderName;
  /**
   * Create a payment for a booking. Returns redirect URL + external id.
   */
  createPayment(params: {
    bookingId: string;
    amountCents: number;
    currency: string;
    description: string;
    clientEmail: string;
    clientName: string;
    successUrl: string;
    cancelUrl: string;
  }): Promise<CreatePaymentResult>;

  /**
   * Verify an incoming webhook/IPN from the provider.
   * Throws if signature is invalid or payload cannot be parsed.
   * Must be idempotent-safe (caller handles duplicates).
   */
  verifyWebhook(request: Request): Promise<VerifyWebhookResult>;

  /**
   * Query current payment status from the provider (optional fallback).
   */
  getStatus?(externalId: string): Promise<PaymentStatus>;
}
