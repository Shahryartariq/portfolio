export type Pull = { number: number; href: string; merged?: boolean };

export type Contribution = {
  slug: string;
  /** The package or project the pull requests went to. */
  name: string;
  org: string;
  /** Its colour in the pile. Dark text goes on top of it, so keep it bright. */
  color: string;
  text: string;
  pulls: Pull[];
};

/** "merged", "in review", or "1 merged, 1 in review" when a project has both. */
export function statusText({ pulls }: Pick<Contribution, "pulls">): string {
  const merged = pulls.filter((p) => p.merged).length;
  const open = pulls.length - merged;
  if (!open) return "merged";
  return merged ? `${merged} merged, ${open} in review` : "in review";
}

/**
 * Pull requests to other people's projects. Projects with merged work come first, then
 * the ones still in review. When a pull request is closed without merging, take it out.
 */
export const contributions: Contribution[] = [
  {
    slug: "tailwind-merge",
    name: "tailwind-merge",
    org: "dcastil",
    color: "#ff5a26",
    text: "Three fixes to the default config, each found by checking merge results against the order of Tailwind's stylesheet: translate-none, scale-none and line-clamp now merge correctly with the classes they conflict with. Those three were merged with tests, and the first is released in v3.7.3. A fourth, in review, stops decoration-clone from being read as an underline colour.",
    pulls: [
      { number: 777, href: "https://github.com/dcastil/tailwind-merge/pull/777", merged: true },
      { number: 783, href: "https://github.com/dcastil/tailwind-merge/pull/783", merged: true },
      { number: 784, href: "https://github.com/dcastil/tailwind-merge/pull/784", merged: true },
      { number: 818, href: "https://github.com/dcastil/tailwind-merge/pull/818" },
    ],
  },
  {
    slug: "sanitize-html",
    name: "sanitize-html",
    org: "ApostropheCMS",
    color: "#ffc800",
    text: "A tag that was renamed by transformTags and then discarded could rename the next closing tag at the same depth, which left the output unbalanced. I ran into it while building the reader view for Hashwire, traced it to a stale entry in the parser's state and sent the fix with tests.",
    pulls: [{ number: 5782, href: "https://github.com/apostrophecms/apostrophe/pull/5782", merged: true }],
  },
  {
    slug: "material-ui",
    name: "Material UI",
    org: "mui",
    color: "#4a86ff",
    text: "The colour helpers, such as alpha and darken, returned invalid CSS for colours written with spaces, like rgb(255 0 0 / 0.5). They now read rgb() and hsl() in both forms, including a percentage alpha. Merged with tests.",
    pulls: [{ number: 49965, href: "https://github.com/mui/material-ui/pull/49965", merged: true }],
  },
  {
    slug: "ant-design",
    name: "Ant Design",
    org: "ant-design",
    color: "#ff4f9e",
    text: "Two documentation fixes in English and Chinese. The Tour API table was missing the steps prop, and its English text had onChange reporting the wrong step. The DirectoryTree table now lists blockNode and showIcon, whose defaults differ from Tree's.",
    pulls: [
      { number: 60043, href: "https://github.com/ant-design/ant-design/pull/60043", merged: true },
      { number: 60285, href: "https://github.com/ant-design/ant-design/pull/60285", merged: true },
    ],
  },
  {
    slug: "launder",
    name: "launder",
    org: "ApostropheCMS",
    color: "#a06bff",
    text: "Two fixes to the input sanitizer behind ApostropheCMS schema fields: links such as MAILTO: and TEL: are accepted in any letter case (merged), and text that is not a date falls back to the default instead of being stored as a broken date (in review).",
    pulls: [
      { number: 5785, href: "https://github.com/apostrophecms/apostrophe/pull/5785", merged: true },
      { number: 5784, href: "https://github.com/apostrophecms/apostrophe/pull/5784" },
    ],
  },
  {
    slug: "tailwindcss",
    name: "Tailwind CSS",
    org: "tailwindlabs",
    color: "#12cdf0",
    text: "IntelliSense never suggested filter-none, backdrop-filter-none or the negative hue-rotate utilities, although they compile and are documented. I found the gap by comparing what compiles with what is suggested. A second fix does the same for spacing values on auto-rows and auto-cols.",
    pulls: [
      { number: 20790, href: "https://github.com/tailwindlabs/tailwindcss/pull/20790" },
      { number: 20792, href: "https://github.com/tailwindlabs/tailwindcss/pull/20792" },
    ],
  },
  {
    slug: "better-auth",
    name: "Better Auth",
    org: "better-auth",
    color: "#35dc7c",
    text: "A CLI fix that came out of building Authforge: the generated default for uuid ids no longer makes Prisma and Drizzle see a schema change on every run.",
    pulls: [{ number: 12944, href: "https://github.com/better-auth/better-auth/pull/12944" }],
  },
];
