export type Pull = {
  number: number;
  href: string;
  /** The day it was merged (UTC). Left out while it is in review. */
  merged?: string;
  /** The first released version that has it. Check the published package before adding one. */
  version?: string;
};

export type Contribution = {
  slug: string;
  /** The package or project the pull requests went to. */
  name: string;
  org: string;
  /** The full story, for developers. It goes into llms.txt. */
  text: string;
  /** What the merged work did, for a reader who doesn't write code. */
  short?: string;
  /** One line about the merged work, for the short list on the home page. */
  brief?: string;
  /** The two projects the page leads with also have a headline and their GitHub stars (counted 2026-12-25). */
  result?: string;
  stars?: number;
  /** One line of output before and after a merged fix, recorded by running the package. */
  change?: { same?: string; before: string; after: string; joined?: boolean };
  /** What the pull requests still in review will do. */
  waiting?: string;
  pulls: Pull[];
};

/** Said about the projects that have a `result`, under the page's headline. */
export const leadIntro = {
  before: "Two of the best-known toolkits for building websites, with around ",
  figure: "100,000 GitHub stars",
  after: " each. Their teams accepted my fixes.",
};

/** Every merged pull request of mine to a repository that isn't mine. */
export const mergedSearch =
  "https://github.com/search?q=is%3Apr+is%3Amerged+author%3AShahryartariq+-user%3AShahryartariq&type=pullrequests";

/** "merged", "in review", or "1 merged, 1 in review" when a project has both. */
export function statusText({ pulls }: Pick<Contribution, "pulls">): string {
  const merged = pulls.filter((p) => p.merged).length;
  const open = pulls.length - merged;
  if (!open) return "merged";
  return merged ? `${merged} merged, ${open} in review` : "in review";
}

/** "Merged 17 December 2026", "2 merged, December 2026" or, across months, "3 merged". */
export function mergedText(pulls: Pull[]): string {
  const days = pulls.flatMap((p) => p.merged ?? []);
  const say = (day: string, options: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat("en-GB", { ...options, month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(day));
  if (days.length === 1) return `Merged ${say(days[0], { day: "numeric" })}`;
  const months = new Set(days.map((d) => say(d, {})));
  return `${days.length} merged${months.size === 1 ? `, ${[...months][0]}` : ""}`;
}

/** 99571 as "99.6k". */
export function starsText(stars: number): string {
  return `${(stars / 1000).toFixed(1)}k`;
}

/** One pull request's own page, or the list of mine in that repository when there are more. */
export function pullsLink(pulls: Pull[]): string {
  if (pulls.length === 1) return pulls[0].href;
  return `${pulls[0].href.replace(/\/pull\/\d+$/, "/pulls")}?q=is%3Apr+author%3AShahryartariq`;
}

/** The pull requests of a project that are merged. */
export const merged = (c: Contribution) => c.pulls.filter((p) => p.merged);

/**
 * Pull requests to other people's projects. Projects with merged work come first, then
 * the ones still in review. When a pull request is closed without merging, take it out.
 */
export const contributions: Contribution[] = [
  {
    slug: "material-ui",
    name: "Material UI",
    org: "mui",
    text: "The colour helpers, such as alpha and darken, returned invalid CSS for colours written with spaces, like rgb(255 0 0 / 0.5). They now read rgb() and hsl() in both forms, including a percentage alpha. Merged with tests.",
    stars: 99_571,
    result: "Colours that came out blank now show up",
    short: "Material UI couldn’t read colours written the modern way. I fixed how it reads them.",
    pulls: [{ number: 49965, href: "https://github.com/mui/material-ui/pull/49965", merged: "2026-12-17" }],
  },
  {
    slug: "ant-design",
    name: "Ant Design",
    org: "ant-design",
    text: "Two documentation fixes in English and Chinese. The Tour API table was missing the steps prop, and its English text had onChange reporting the wrong step. The DirectoryTree table now lists blockNode and showIcon, whose defaults differ from Tree's.",
    stars: 100_747,
    result: "Missing and wrong instructions, corrected",
    short: "Two pages left settings out, and one explained a setting wrongly. I corrected both, in English and Chinese.",
    brief: "Missing and wrong instructions, corrected in English and Chinese.",
    pulls: [
      { number: 60043, href: "https://github.com/ant-design/ant-design/pull/60043", merged: "2026-12-14" },
      { number: 60285, href: "https://github.com/ant-design/ant-design/pull/60285", merged: "2026-12-24" },
    ],
  },
  {
    slug: "sanitize-html",
    name: "sanitize-html",
    org: "ApostropheCMS",
    text: "A tag that was renamed by transformTags and then discarded could rename the next closing tag at the same depth, which left the output unbalanced. I ran into it while building the reader view for Hashwire, traced it to a stale entry in the parser's state and sent the fix with tests.",
    short: "A security tool that strips unsafe code out of web pages. It no longer breaks the links it leaves behind.",
    brief: "Strips unsafe code out of web pages. It no longer breaks the links it leaves behind.",
    change: { same: "Docs", before: "</span>", after: "</a>" },
    pulls: [{ number: 5782, href: "https://github.com/apostrophecms/apostrophe/pull/5782", merged: "2026-11-30", version: "2.19.0" }],
  },
  {
    slug: "tailwind-merge",
    name: "tailwind-merge",
    org: "dcastil",
    text: "Three fixes to the default config, each found by checking merge results against the order of Tailwind's stylesheet: translate-none, scale-none and line-clamp now merge correctly with the classes they conflict with. Those three were merged with tests, and the first is released in v3.7.3. A fourth, in review, stops decoration-clone from being read as an underline colour.",
    short: "Decides which style wins when two of them clash. Three cases where it kept both are fixed.",
    brief: "Decides which style wins when two of them clash. Three cases are fixed.",
    change: { before: "translate-none", after: "translate-x-8" },
    waiting: "Underline colours stay when they should",
    pulls: [
      { number: 777, href: "https://github.com/dcastil/tailwind-merge/pull/777", merged: "2026-12-01", version: "3.7.3" },
      { number: 783, href: "https://github.com/dcastil/tailwind-merge/pull/783", merged: "2026-12-02" },
      { number: 784, href: "https://github.com/dcastil/tailwind-merge/pull/784", merged: "2026-12-02" },
      { number: 818, href: "https://github.com/dcastil/tailwind-merge/pull/818" },
    ],
  },
  {
    slug: "launder",
    name: "launder",
    org: "ApostropheCMS",
    text: "Two fixes to the input sanitizer behind ApostropheCMS schema fields: links such as MAILTO: and TEL: are accepted in any letter case (merged), and text that is not a date falls back to the default instead of being stored as a broken date (in review).",
    short: "Cleans up what people type into forms. Email and phone links typed in capitals no longer break.",
    brief: "Cleans up what people type into forms. Links typed in capitals now work.",
    change: { before: "http://", after: "MAILTO:someone@example.com", joined: true },
    waiting: "Text that isn’t a date is no longer saved as one",
    pulls: [
      { number: 5785, href: "https://github.com/apostrophecms/apostrophe/pull/5785", merged: "2026-12-14", version: "1.7.3" },
      { number: 5784, href: "https://github.com/apostrophecms/apostrophe/pull/5784" },
    ],
  },
  {
    slug: "tailwindcss",
    name: "Tailwind CSS",
    org: "tailwindlabs",
    text: "IntelliSense never suggested filter-none, backdrop-filter-none or the negative hue-rotate utilities, although they compile and are documented. I found the gap by comparing what compiles with what is suggested. A second fix does the same for spacing values on auto-rows and auto-cols.",
    waiting: "The editor suggests classes it used to miss",
    pulls: [
      { number: 20790, href: "https://github.com/tailwindlabs/tailwindcss/pull/20790" },
      { number: 20792, href: "https://github.com/tailwindlabs/tailwindcss/pull/20792" },
    ],
  },
  {
    slug: "better-auth",
    name: "Better Auth",
    org: "better-auth",
    text: "A CLI fix that came out of building Authforge: the generated default for uuid ids no longer makes Prisma and Drizzle see a schema change on every run.",
    waiting: "No needless database change on every run",
    pulls: [{ number: 12944, href: "https://github.com/better-auth/better-auth/pull/12944" }],
  },
];
