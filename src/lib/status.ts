import { unstable_cache } from "next/cache";
import { projects } from "@/data/projects";
import { STATUS_TTL_MS, type SiteStatus, type Statuses } from "./status-shared";

export type { SiteStatus, Statuses };

const TIMEOUT_MS = 6000;
const SLOW_MS = 2500;

/**
 * Whether a response means the site is serving visitors. A 404 or 410 means the
 * deployment is gone, so it is down. 401, 403 and 429 mean the site answered but
 * turned this automated check away, which still counts as reachable.
 */
export function reachable(status: number): boolean {
  if (status >= 200 && status < 400) return true;
  return status === 401 || status === 403 || status === 429;
}

export function classify(ok: boolean, ms: number | null): SiteStatus["state"] {
  if (!ok || ms === null) return "down";
  return ms > SLOW_MS ? "slow" : "up";
}

async function attempt(url: string): Promise<{ ok: boolean; ms: number | null }> {
  const started = performance.now();
  try {
    const res = await fetch(url, {
      method: "GET",
      redirect: "follow",
      cache: "no-store",
      signal: AbortSignal.timeout(TIMEOUT_MS),
      headers: { "user-agent": "shehryartariq.me status check" },
    });
    const ms = Math.round(performance.now() - started);
    // Only the status line matters, so don't download the page.
    void res.body?.cancel().catch(() => {});
    return { ok: reachable(res.status), ms };
  } catch {
    return { ok: false, ms: null };
  }
}

/**
 * A cold start, or this server being busy, can make one check slow or fail on a site that
 * is fine. So a check that isn't "up" is done once more, and the better answer counts.
 */
export async function check(slug: string, url: string): Promise<SiteStatus> {
  let best = await attempt(url);
  if (classify(best.ok, best.ms) !== "up") {
    const again = await attempt(url);
    if (again.ok && (!best.ok || again.ms! < best.ms!)) best = again;
  }
  const { ok, ms } = best;
  return { slug, state: classify(ok, ms), ms: ok ? ms : null, checkedAt: new Date().toISOString() };
}

/** Sample data for tests and for builds without network access. */
function sample(): SiteStatus[] {
  const times = [182, 240, 311, 205, 158, 274, 390];
  return projects.map((p, i) => ({
    slug: p.slug,
    state: "up",
    ms: times[i % times.length],
    checkedAt: "2026-11-11T07:00:00.000Z",
  }));
}

const round = () => Promise.all(projects.map((p) => check(p.slug, p.url)));
const bySlug = (list: SiteStatus[]): Statuses => Object.fromEntries(list.map((s) => [s.slug, s]));

const cachedRound = unstable_cache(round, ["site-status-v2"], { revalidate: STATUS_TTL_MS / 1000 });

/** For rendering the page: quick, but may be the last saved round. */
export async function getStatuses(): Promise<Statuses> {
  return bySlug(process.env.STATUS_SAMPLE_DATA === "1" ? sample() : await cachedRound());
}

let latest: { at: number; list: Promise<SiteStatus[]> } | undefined;

/**
 * For /api/status: never older than five minutes. Requests in that window share one
 * round, so calling the address again and again doesn't send more traffic to the projects.
 */
export async function getFreshStatuses(now = Date.now()): Promise<Statuses> {
  if (process.env.STATUS_SAMPLE_DATA === "1") return bySlug(sample());
  if (!latest || now - latest.at >= STATUS_TTL_MS) latest = { at: now, list: round() };
  return bySlug(await latest.list);
}
