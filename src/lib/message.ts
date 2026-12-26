/** What a visitor writes in the contact form. */
export type Message = { from: string; email: string; message: string };

/** Longest message the form accepts. */
export const MESSAGE_MAX = 1500;

/**
 * Longest mailto link to offer. Windows drops longer ones without saying so, and
 * a message grows when it goes into a link: a space takes 3 characters, an Urdu letter 6.
 */
export const MAILTO_MAX = 2000;

/** Loose check for an optional reply address: something@something.tld, no spaces. */
export function looksLikeEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

const subject = (m: Message) => `Message from ${m.from}`;
const body = (m: Message) => [m.message, "", m.from, ...(m.email ? [m.email] : [])].join("\n");

/**
 * The link that opens the visitor's email app. When the message doesn't fit in a link,
 * `complete` is false and the email opens with only the subject, ready for the copied text.
 */
export function mailLink(to: string, m: Message): { href: string; complete: boolean } {
  const empty = `mailto:${to}?subject=${encodeURIComponent(subject(m))}`;
  const full = `${empty}&body=${encodeURIComponent(body(m))}`;
  return full.length <= MAILTO_MAX ? { href: full, complete: true } : { href: empty, complete: false };
}

/** The same email as plain text, for visitors whose browser has no email app to open. */
export function asText(to: string, m: Message): string {
  return [`To: ${to}`, `Subject: ${subject(m)}`, "", body(m)].join("\n");
}
