export interface Testimonial {
  name: string;
  role?: string;
  text: string;
  rating: number;
}

/**
 * Testimonials data. Populate this with real client testimonials.
 * Leave empty ([]) and the Testimonials section is hidden entirely.
 */
export const testimonials: Testimonial[] = [];
