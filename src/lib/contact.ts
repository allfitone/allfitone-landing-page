import type { Language } from "@/lib/content";

/**
 * The contact page's two ways in: a WhatsApp chat, and the form, whose message the Allfit One
 * API sends to hello@allfit.one. The site is static files, so the browser posts straight to the
 * API; `NEXT_PUBLIC_CONTACT_URL` points a local build at another one.
 */
export const contactPath = "/contact";

/** Opens a chat with the official number, in WhatsApp or in the browser. */
export const whatsappUrl = "https://wa.me/573001244135";

const contactUrl = process.env.NEXT_PUBLIC_CONTACT_URL ?? "https://api.allfit.one/site/v1/contact-messages";

/** The longest value of each field; the API refuses anything longer. */
export const contactLimits = { name: 80, email: 254, message: 4000 } as const;

export interface ContactMessage {
  name: string;
  email: string;
  message: string;
  language: Language;
  consent: true;
}

export type ContactOutcome = "sent" | "rate-limited" | "failed";

/**
 * The shape of an address, in the plain characters an email header takes, as the API reads it.
 * Whether it exists shows only when somebody answers it.
 */
export function isPlausibleEmail(value: string): boolean {
  return /^[a-z0-9!#$%&'*+/=?^_`{|}~-]+(?:\.[a-z0-9!#$%&'*+/=?^_`{|}~-]+)*@(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,}$/i.test(value);
}

export async function sendContactMessage(message: ContactMessage): Promise<ContactOutcome> {
  try {
    const response = await fetch(contactUrl, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(message),
      signal: AbortSignal.timeout(20_000),
    });
    if (response.ok) return "sent";
    return response.status === 429 ? "rate-limited" : "failed";
  } catch {
    return "failed";
  }
}
