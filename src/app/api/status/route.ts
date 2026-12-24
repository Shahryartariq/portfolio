import { getFreshStatuses } from "@/lib/status";
import { secondsLeft } from "@/lib/status-shared";

// Runs per request. The CDN keeps the answer until the checks are five minutes old, then
// waits for a new round instead of serving the old one, which is what the page would do.
export const dynamic = "force-dynamic";

export async function GET() {
  const statuses = await getFreshStatuses();
  const keep = secondsLeft(statuses, Date.now());
  return Response.json(statuses, {
    headers: { "cache-control": `public, max-age=0, s-maxage=${keep}`, "x-robots-tag": "noindex" },
  });
}
