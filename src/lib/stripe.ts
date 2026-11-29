import Stripe from "stripe";

let _stripe: Stripe | null = null;

export function getStripe(): Stripe {
  if (!_stripe) {
    if (!process.env.STRIPE_SECRET_KEY) {
      throw new Error("STRIPE_SECRET_KEY environment variable is required");
    }
    _stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
      typescript: true,
    });
  }
  return _stripe;
}

export const STRIPE_SUCCESS_URL = `${process.env.NEXT_PUBLIC_SITE_URL}/booking/success`;
export const STRIPE_CANCEL_URL = `${process.env.NEXT_PUBLIC_SITE_URL}/booking/cancelled`;
