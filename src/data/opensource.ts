export type Contribution = {
  slug: string;
  /** The package or project the pull requests went to. */
  name: string;
  org: string;
  status: "merged" | "review";
  text: string;
  pulls: { number: number; href: string }[];
};

/** Pull requests to other people's projects. Merged work comes first. */
export const contributions: Contribution[] = [
  {
    slug: "tailwind-merge",
    name: "tailwind-merge",
    org: "dcastil",
    status: "merged",
    text: "A translate-none class stayed in the result when a translate-x, translate-y or translate-z class came after it, and because of the order of Tailwind's stylesheet it then won in the browser. Fixed in the default config with tests, and released in v3.7.3.",
    pulls: [{ number: 777, href: "https://github.com/dcastil/tailwind-merge/pull/777" }],
  },
  {
    slug: "sanitize-html",
    name: "sanitize-html",
    org: "ApostropheCMS",
    status: "merged",
    text: "A tag that was renamed by transformTags and then discarded could rename the next closing tag at the same depth, which left the output unbalanced. I ran into it while building the reader view for Hashwire, traced it to a stale entry in the parser's state and sent the fix with tests.",
    pulls: [{ number: 5782, href: "https://github.com/apostrophecms/apostrophe/pull/5782" }],
  },
  {
    slug: "launder",
    name: "launder",
    org: "ApostropheCMS",
    status: "review",
    text: "Two fixes to the input sanitizer behind ApostropheCMS schema fields: links such as MAILTO: and TEL: are accepted in any letter case, and text that is not a date now falls back to the default instead of being stored as a broken date.",
    pulls: [
      { number: 5785, href: "https://github.com/apostrophecms/apostrophe/pull/5785" },
      { number: 5784, href: "https://github.com/apostrophecms/apostrophe/pull/5784" },
    ],
  },
  {
    slug: "better-auth",
    name: "Better Auth",
    org: "better-auth",
    status: "review",
    text: "Two CLI fixes that came out of building Authforge: generated uuid id defaults no longer cause endless schema drift in Prisma and Drizzle, and the CLI can load an auth config that imports server-only.",
    pulls: [
      { number: 12944, href: "https://github.com/better-auth/better-auth/pull/12944" },
      { number: 12945, href: "https://github.com/better-auth/better-auth/pull/12945" },
    ],
  },
];
