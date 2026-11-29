import type {
  PaymentProvider,
  CreatePaymentResult,
  VerifyWebhookResult,
} from "@/lib/payment/types";

/**
 * Manual payment (bank transfer / Payoneer request link).
 *
 * Flow:
 * 1. Client submits booking → status `awaiting_payment`, no redirect.
 * 2. Admin gets notified, sees booking in /admin, approves it.
 * 3. Client receives email with payment instructions (Payoneer link / bank details).
 *
 * Required env:
 *   MANUAL_PAYMENT_INSTRUCTIONS - editable template (supports {{name}}, {{service}}, {{price}}, {{bookingId}})
 *   MANUAL_PAYONEER_LINK        - Payoneer request link (optional)
 *   MANUAL_BANK_DETAILS         - bank details text (optional)
 */
export class ManualProvider implements PaymentProvider {
  name = "manual" as const;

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
    // No external provider call — booking stays awaiting manual approval.
    const instructions = renderInstructions({
      name: params.clientName,
      service: params.description,
      price: (params.amountCents / 100).toFixed(2),
      bookingId: params.bookingId,
    });

    return {
      redirectUrl: null,
      externalId: null,
      clientInstructions: instructions,
    };
  }

  async verifyWebhook(_request: Request): Promise<VerifyWebhookResult> {
    // Manual provider has no webhook — this should never be called.
    throw new Error("Manual provider does not support webhooks");
  }
}

interface RenderInstructionsParams {
  name: string;
  service: string;
  price: string;
  bookingId: string;
}

function renderInstructions(p: RenderInstructionsParams): string {
  const template =
    process.env.MANUAL_PAYMENT_INSTRUCTIONS ||
    "Thank you for your booking {{bookingId}}.\n\nPlease pay {{price}} USD to complete your {{service}} booking.\n\nPayoneer: {{payoneerLink}}\nBank: {{bankDetails}}\n\nOnce payment is received, your session will be confirmed.";

  return template
    .replace(/{{name}}/g, p.name)
    .replace(/{{service}}/g, p.service)
    .replace(/{{price}}/g, p.price)
    .replace(/{{bookingId}}/g, p.bookingId)
    .replace(/{{payoneerLink}}/g, process.env.MANUAL_PAYONEER_LINK || "—")
    .replace(/{{bankDetails}}/g, process.env.MANUAL_BANK_DETAILS || "—");
}

// Exposed for unit tests
export { renderInstructions };
