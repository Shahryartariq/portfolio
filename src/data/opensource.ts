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
    text: "Three fixes to the default config, each found by checking merge results against the order of Tailwind's stylesheet: translate-none, scale-none and line-clamp now merge correctly with the classes they conflict with. All three were merged with tests, and the first is released in v3.7.3.",
    pulls: [
      { number: 777, href: "https://github.com/dcastil/tailwind-merge/pull/777" },
      { number: 783, href: "https://github.com/dcastil/tailwind-merge/pull/783" },
      { number: 784, href: "https://github.com/dcastil/tailwind-merge/pull/784" },
    ],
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
    slug: "tailwindcss",
    name: "Tailwind CSS",
    org: "tailwindlabs",
    status: "review",
    text: "IntelliSense never suggested filter-none, backdrop-filter-none or the negative hue-rotate utilities, although they compile and are documented. I found the gap by comparing what compiles with what is suggested. The fix also makes canonicalization use the negative utilities.",
    pulls: [{ number: 20790, href: "https://github.com/tailwindlabs/tailwindcss/pull/20790" }],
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
