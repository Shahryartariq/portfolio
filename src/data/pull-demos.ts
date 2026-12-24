/**
 * What each pull request in opensource.ts changed, as a before and after that a
 * visitor can play with.
 *
 * Nothing here is made up. The outputs were recorded by running each project's
 * code at the commit before the pull request and at the pull request itself, and
 * the `patch` lines come from its diff, with "…" where something is left out. Two
 * exceptions: the Ant Design rows are the documentation text itself, and the Better
 * Auth behaviour is as its pull request describes it. Record again when a pull
 * request changes in review.
 */
export type PullDemo = {
  /** The class, prop or call it is about: the name on the demo's button. */
  title: string;
  /** What you see without the fix, and with it. */
  bug: string;
  fix: string;
  /** The lines that make the difference, from the diff. */
  patch: string[];
};

export const pullDemos: Record<number, PullDemo> = {
  777: {
    title: "translate-none",
    bug: "twMerge kept both classes, and translate-none wins in the browser. Move the slider: the box is stuck.",
    fix: "translate-none is dropped, so the box goes where the slider says.",
    patch: ["+ 'translate-x': ['translate-none'],"],
  },
  783: {
    title: "scale-none",
    bug: "Both classes stayed, and scale-none wins in the browser. Move the slider: the box keeps its width.",
    fix: "scale-none is dropped, so the box stretches with the slider.",
    patch: ["+ 'scale-x': ['scale-none'],"],
  },
  784: {
    title: "line-clamp",
    bug: "overflow-y-auto stayed next to line-clamp-2, so text that should stop after two lines still scrolls.",
    fix: "overflow-y-auto is dropped. The text stops after two lines and stays put.",
    patch: ["- 'line-clamp': ['display', 'overflow'],", "+ 'line-clamp': ['display', 'overflow', 'overflow-x', 'overflow-y'],"],
  },
  818: {
    title: "decoration-clone",
    bug: "decoration-clone was read as an underline colour, so it pushed the real colour out. Pick one: nothing happens.",
    fix: "Both classes stay, and the underline takes the colour you pick.",
    patch: ["+ decoration: ['slice', 'clone'],"],
  },
  5782: {
    title: "transformTags",
    bug: "The first link has no address, so it is renamed to span and removed. Its new name then closed the next link.",
    fix: "Each closing tag uses only its own name, so the link closes as a link.",
    patch: ["+ if (transformMap[depth]) {", "+   name = transformMap[depth];", "+   delete transformMap[depth];", "+ }"],
  },
  49965: {
    title: "alpha()",
    bug: "The numbers after the first space were lost. Browsers reject the result, so there is no colour to show.",
    fix: "All three numbers are read, so the colour and its opacity come through.",
    patch: ["+ values = values.trim().split(/\\s*\\/\\s*|\\s+/);"],
  },
  60043: {
    title: "Tour",
    bug: "The Tour docs left out steps, the prop that holds the tour, and said onChange reports the previous step.",
    fix: "steps is listed, and onChange says what it really reports: the new step.",
    patch: ["+ | steps | The steps of the tour | …"],
  },
  60285: {
    title: "DirectoryTree",
    bug: "The DirectoryTree docs listed one prop. Two others have defaults that differ from Tree's, and nothing said so.",
    fix: "blockNode and showIcon are listed, both true by default.",
    patch: ["+ | blockNode | … | boolean | true |", "+ | showIcon | … | boolean | true |"],
  },
  5785: {
    title: "launder.url",
    bug: "A scheme in capitals was taken for a domain name, so http:// was put in front and the link broke.",
    fix: "Schemes work in any letter case, so the link comes back as it was typed.",
    patch: ["- href.match(/^(…((mailto|tel|sms):)|…)/)", "+ href.match(/^(…((mailto|tel|sms):)|…)/i)"],
  },
  5784: {
    title: "launder.date",
    bug: "Text with a dash or a slash in it was split up and passed on as if it were a date.",
    fix: "Text that is not a date gets the default, which is null here.",
    patch: ["+ return date.split(separator).every(component => component.match(/^\\d+$/));"],
  },
  20790: {
    title: "filter-none",
    bug: "These classes compile and are documented, but the editor never suggested them.",
    fix: "The editor suggests them as you type.",
    patch: ["+ suggest('filter', () => […])", "+ supportsNegative: true,"],
  },
  20792: {
    title: "auto-rows",
    bug: "The editor suggested only the four named sizes, although every spacing step works.",
    fix: "All the spacing steps are suggested too: 38 in place of 4.",
    patch: ["+ suggest('auto-rows', () => […])", "+ suggest('auto-cols', () => […])"],
  },
  12944: {
    title: "uuid default",
    bug: "PostgreSQL reports the default without pg_catalog, so Prisma saw a change and wrote a new migration on every run.",
    fix: "The default matches what PostgreSQL reports. Run it as often as you like: nothing new to migrate.",
    patch: ['- "pg_catalog.gen_random_uuid()"', '+ "gen_random_uuid()"'],
  },
};

/** An input with what came out before the fix and after it. `null` is the default value. */
export type Recorded = { input: string; before: string; after: string | null };

/** launder.url(input), #5785 */
export const urlRuns: Recorded[] = [
  {
    input: "MAILTO:someone@example.com",
    before: "http://MAILTO:someone@example.com",
    after: "MAILTO:someone@example.com",
  },
  { input: "Tel:+1.215.555.0100", before: "http://Tel:+1.215.555.0100", after: "Tel:+1.215.555.0100" },
  { input: "SMS:+1.215.555.0100", before: "http://SMS:+1.215.555.0100", after: "SMS:+1.215.555.0100" },
];

/** launder.date(input, null), #5784 */
export const dateRuns: Recorded[] = [
  { input: "not-a-date", before: "0not-0a-date", after: null },
  { input: "a/b/c", before: "000c-0a-0b", after: null },
  { input: "2022-05-09Tgarbage", before: "2022-05-09Tgarbage", after: null },
];

/** The spacing steps Tailwind suggests for a utility, #20792. */
const STEPS =
  "0 0.5 1 1.5 2 2.5 3 3.5 4 5 6 7 8 9 10 11 12 14 16 20 24 28 32 36 40 44 48 52 56 60 64 72 80 96".split(" ");
const NAMED = ["auto", "fr", "max", "min"];
const HUES = ["0", "15", "30", "60", "90", "180"];

/** The endings suggested after each prefix, before and after. #20790 and #20792 */
export type Suggested = { prefix: string; before: string[]; after: string[] };

export const filterRuns: Suggested[] = [
  { prefix: "-hue-rotate-", before: [], after: HUES },
  { prefix: "filter-", before: [], after: ["none"] },
  { prefix: "backdrop-filter-", before: [], after: ["none"] },
];

export const autoRuns: Suggested[] = [
  { prefix: "auto-rows-", before: NAMED, after: [...STEPS, ...NAMED] },
  { prefix: "auto-cols-", before: NAMED, after: [...STEPS, ...NAMED] },
];

export type Rgb = readonly [number, number, number];

/** What Material UI's alpha() returned for `rgb(r g b)` before #49965, and returns now. */
export function alphaOf([r, g, b]: Rgb, value: number, fixed: boolean): string {
  return fixed ? `rgba(${r}, ${g}, ${b}, ${value})` : `rgba(${r}, , , ${value})`;
}

/** What twMerge returned for each input, before and after. #777, #783, #784 and #818 */
export function twMergeOf(number: 777 | 783 | 784 | 818, value: string | number, fixed: boolean): { all: string[]; kept: string[] } {
  const all = {
    777: ["translate-none", `translate-x-${value}`],
    783: ["scale-none", `scale-x-${value}`],
    784: ["overflow-y-auto", "line-clamp-2"],
    818: [`decoration-${value}-500`, "decoration-clone"],
  }[number];
  if (number === 818) return { all, kept: fixed ? all : all.slice(1) };
  return { all, kept: fixed ? all.slice(1) : all };
}

/** Rows of the two Ant Design tables. `was` is the wording before; `added` rows were missing. */
export type DocRow = { prop: string; text: string; was?: string; added?: boolean };

export const tourRows: DocRow[] = [
  {
    prop: "onChange",
    text: "Callback when the step changes. current is the new step",
    was: "Callback when the step changes. Current is the previous step",
  },
  { prop: "current", text: "What is the current step" },
  { prop: "steps", text: "The steps of the tour", added: true },
];

export const treeRows: DocRow[] = [
  { prop: "blockNode", text: "Whether treeNode fill remaining horizontal space. Default: true", added: true },
  { prop: "expandAction", text: "Directory opening logic. Default: click" },
  { prop: "showIcon", text: "Controls whether to display the icon node. Default: true", added: true },
];
