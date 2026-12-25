import type { Metadata } from "next";
import { GitHubSkyline } from "@/components/GitHubSkyline";
import { Heatmap } from "@/components/Heatmap";
import { OpenSource } from "@/components/OpenSource";
import { getCalendar } from "@/lib/calendar";
import { GITHUB_USER, prettyDate, stats } from "@/lib/contributions";
import { page, pageMetadata } from "@/lib/page-metadata";

export const metadata: Metadata = pageMetadata(page("/open-source"));

export default async function OpenSourcePage() {
  const calendar = await getCalendar();
  const gh = stats(calendar.days);

  return (
    <main id="main" className="page">
      <OpenSource />

      <section className="page-part wrap" id="skyline" aria-labelledby="skyline-title">
        <div className="section-head">
          <h2 className="show-title show-title-part" id="skyline-title">
            A year on GitHub, in 3D
          </h2>
          <div>
            <p className="section-note">
              Each building is one day of my last year on GitHub. The taller it is, the more I committed that day.{" "}
              {calendar.source === "live"
                ? "It updates from my profile every few hours."
                : "This is a recent snapshot of my profile."}
            </p>
            <dl className="skyline-stats">
              <div>
                <dt>Contributions</dt>
                <dd>{gh.total.toLocaleString("en-US")}</dd>
              </div>
              <div>
                <dt>Active days</dt>
                <dd>
                  {gh.activeDays} of {calendar.days.length}
                </dd>
              </div>
              <div>
                <dt>Longest streak</dt>
                <dd>{gh.longestStreak} days</dd>
              </div>
              {gh.busiest && (
                <div>
                  <dt>Busiest day</dt>
                  <dd>
                    {gh.busiest.count} on {prettyDate(gh.busiest.date)}
                  </dd>
                </div>
              )}
            </dl>
          </div>
        </div>
        <GitHubSkyline
          start={calendar.days[0]?.date ?? "2025-01-01"}
          counts={calendar.days.map((d) => d.count).join(",")}
          user={GITHUB_USER}
        >
          <Heatmap days={calendar.days} />
        </GitHubSkyline>
      </section>
    </main>
  );
}
