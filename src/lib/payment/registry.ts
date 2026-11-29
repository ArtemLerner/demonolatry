import type { PaymentProvider } from "@/lib/payment/types";
import { CryptoProvider } from "@/lib/payment/providers/nowpayments";
import { ManualProvider } from "@/lib/payment/providers/manual";

/**
 * Registry of available payment providers.
 * To add a new provider: implement the PaymentProvider interface and add it here.
 */
const PROVIDERS: Record<string, PaymentProvider> = {
  crypto: new CryptoProvider(),
  manual: new ManualProvider(),
};

export function getProvider(name: string): PaymentProvider {
  const provider = PROVIDERS[name];
  if (!provider) {
    throw new Error(`Unknown payment provider: ${name}`);
  }
  return provider;
}

export function listProviders(): PaymentProvider[] {
  // Manual is always available; crypto only if API key is configured.
  const providers: PaymentProvider[] = [PROVIDERS.manual];
  if (process.env.NOWPAYMENTS_API_KEY) {
    providers.push(PROVIDERS.crypto);
  }
  return providers;
}

export function isProviderAvailable(name: string): boolean {
  if (name === "manual") return true;
  if (name === "crypto") return Boolean(process.env.NOWPAYMENTS_API_KEY);
  return false;
}
