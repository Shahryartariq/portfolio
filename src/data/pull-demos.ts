/**
 * What the two large before and after panels of the open source section show.
 *
 * Nothing here is made up. The Material UI results were recorded by running its code
 * at the commit before the pull request and at the pull request itself. The Ant Design
 * rows are the documentation text.
 */
type Rgb = readonly [number, number, number];

/** What Material UI's alpha() returned for `rgb(r g b)` before #49965, and returns now. */
export function alphaOf([r, g, b]: Rgb, value: number, fixed: boolean): string {
  return fixed ? `rgba(${r}, ${g}, ${b}, ${value})` : `rgba(${r}, , , ${value})`;
}

export const rampColour: Rgb = [0, 127, 255];
export const rampSteps = [0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1];

/** Rows of Ant Design's Tour table, #60043. A [before, after] pair is wording that changed; `added` rows were missing. */
export type DocRow = { prop: string; text: (string | [string, string])[]; added?: boolean };

export const tourRows: DocRow[] = [
  {
    prop: "onChange",
    text: ["Callback when the step changes. ", ["Current", "current"], " is the ", ["previous", "new"], " step"],
  },
  { prop: "current", text: ["What is the current step"] },
  { prop: "steps", text: ["The steps of the tour"], added: true },
];
