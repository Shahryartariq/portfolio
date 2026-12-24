/** The parts of the project status that the page and the server both use. */
export type SiteStatus = {
  slug: string;
  state: "up" | "slow" | "down";
  /** Response time in ms, or null when the site didn't answer. */
  ms: number | null;
  checkedAt: string;
};

export type Statuses = Record<string, SiteStatus>;

/** How long one round of checks counts as current. */
export const STATUS_TTL_MS = 5 * 60 * 1000;

/** True when the oldest check is past its time, so the page should ask for a new round. */
export function isStale(statuses: Statuses, now: number): boolean {
  return Object.values(statuses).some((s) => now - Date.parse(s.checkedAt) > STATUS_TTL_MS);
}

/** Seconds until these checks go stale, for the CDN's cache. At least 1, so a burst of requests is still shared. */
export function secondsLeft(statuses: Statuses, now: number): number {
  const oldest = Math.min(...Object.values(statuses).map((s) => Date.parse(s.checkedAt)));
  const left = Math.ceil((oldest + STATUS_TTL_MS - now) / 1000);
  return Math.min(STATUS_TTL_MS / 1000, Math.max(1, left));
}

export function countUp(statuses: Statuses): { up: number; total: number } {
  const list = Object.values(statuses);
  return { up: list.filter((s) => s.state !== "down").length, total: list.length };
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** "Nov 11, 07:00 UTC". The date is always there, so an old check can't pass for one from today. */
export function checkedLabel(iso: string): string {
  const d = new Date(iso);
  const two = (n: number) => String(n).padStart(2, "0");
  return `${MONTHS[d.getUTCMonth()]} ${d.getUTCDate()}, ${two(d.getUTCHours())}:${two(d.getUTCMinutes())} UTC`;
}
