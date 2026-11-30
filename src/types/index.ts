export type ServiceKey =
  | "consultation"
  | "diagnostics"
  | "ritual_sphere"
  | "cleanse"
  | "quick_money";

export interface Service {
  id: string;
  key: ServiceKey;
  name: string;
  description: string;
  price: number; // cents
  durationMin: number;
  active: boolean;
  sortOrder: number;
}

export interface BookingFormData {
  name: string;
  email: string;
  phone: string;
  service: ServiceKey;
  dateTime: string; // ISO string in client's local time
  timezone: string;
  message: string;
  consent: boolean;
  turnstileToken: string;
}

export interface NewsletterFormData {
  email: string;
  turnstileToken: string;
}

export type BookingStatus =
  | "pending"
  | "awaiting_payment"
  | "paid"
  | "completed"
  | "cancelled"
  | "refunded";

export interface Lead {
  id: string;
  email: string;
  name: string | null;
  phone: string | null;
  source: string;
  utmSource: string | null;
  utmMedium: string | null;
  utmCampaign: string | null;
  ipHash: string | null;
  consentGiven: boolean;
  consentAt: string | null;
  createdAt: string;
}

export interface Booking {
  id: string;
  leadId: string;
  serviceKey: ServiceKey;
  priceCents: number;
  status: BookingStatus;
  scheduledAt: string | null;
  timezone: string | null;
  message: string | null;
  externalId: string | null;
  paidAt: string | null;
  provider: string | null;
  adminNotes: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface NewsletterSubscriber {
  id: string;
  email: string;
  ipHash: string | null;
  consentAt: string | null;
  subscribed: boolean;
  createdAt: string;
}

export interface AdminUser {
  id: string;
  email: string;
  role: string;
}

export interface UTMParams {
  utmSource: string | null;
  utmMedium: string | null;
  utmCampaign: string | null;
}

export interface PaymentRecord {
  id: string;
  bookingId: string;
  provider: string;
  amountCents: number;
  currency: string;
  status: string;
  externalId: string | null;
  paidAt: string | null;
  createdAt: string;
}
