import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("next/cache", () => ({ unstable_cache: (fn: unknown) => fn }));

import { filterItems, type PaletteItem } from "@/components/CommandPalette";
import { chainData } from "@/data/chain";
import { clients } from "@/data/clients";
import { logos } from "@/data/logos";
import { contributions, mergedText, pullsLink, starsText, statusText } from "@/data/opensource";
import { about } from "@/data/profile";
import { projects, publicCode } from "@/data/projects";
import { alphaOf, tourRows } from "@/data/pull-demos";
import { screens } from "@/data/screens";
import { oldSections, pages, projectPath } from "@/data/pages";
import { scenes } from "@/data/project-scenes";
import { projectPages } from "@/data/project-pages";
import { bill } from "@/components/BillSplit";
import { paletteItems } from "@/lib/palette";
import { page, pageMetadata } from "@/lib/page-metadata";
import { asText, looksLikeEmail, mailLink, MAILTO_MAX, MESSAGE_MAX, type Message } from "@/lib/message";
import { check, classify, getFreshStatuses, getStatuses, reachable } from "@/lib/status";
import { checkedLabel, countUp, isStale, secondsLeft, STATUS_TTL_MS, type Statuses } from "@/lib/status-shared";

describe("content", () => {
  it("has unique project slugs with https links", () => {
    expect(new Set(projects.map((p) => p.slug)).size).toBe(projects.length);
    for (const p of projects) {
      expect(p.url).toMatch(/^https:\/\//);
      if (p.repo) expect(p.repo).toMatch(/^https:\/\/github\.com\/Shahryartariq\/[a-z]+$/);
    }
    // Barabar's code is private, so the page must never link to it or count it as public.
    expect(projects.filter((p) => !p.repo).map((p) => p.slug)).toEqual(["barabar"]);
    expect(publicCode).toHaveLength(projects.length - 1);
  });

  it("has a picture of every project, and its pictures for the projects page", () => {
    expect(Object.keys(screens).sort()).toEqual(projects.map((p) => p.slug).sort());
    expect(Object.keys(scenes).sort()).toEqual(projects.map((p) => p.slug).sort());
    for (const s of Object.values(scenes)) expect(s.phones?.length || s.card).toBeTruthy();
    expect(projects.filter((p) => p.lead).map((p) => p.slug)).toEqual(["barabar", "satscope", "authforge", "bitebox"]);
    // The projects page has no Full-stack button, because it would show them all.
    expect(projects.filter((p) => !p.areas.includes("fullstack"))).toEqual([]);
  });

  it("has a logo for every tool, except the ones shown by name on purpose", () => {
    const tools = about.stack.flatMap((g) => g.items.map((t) => (typeof t === "string" ? t : t.name)));
    expect(new Set(tools).size).toBe(tools.length);
    expect(Object.keys(logos).filter((name) => !tools.includes(name))).toEqual([]);
    expect(tools.filter((name) => !(name in logos))).toEqual([
      "Tailwind CSS",
      "REST",
      "gRPC",
      "PostgreSQL",
      "Docker",
      "GitHub Actions",
      "DigitalOcean",
    ]);
    for (const { href } of Object.values(logos)) expect(href).toMatch(/^https:\/\//);
  });

  it("has valid, ordered dates in the chain", () => {
    for (const d of chainData) {
      expect(d.start).toMatch(/^\d{4}-(0[1-9]|1[0-2])$/);
      if (d.end) expect(d.end >= d.start).toBe(true);
    }
    const starts = chainData.map((d) => d.start);
    expect([...starts].sort()).toEqual(starts);
  });

  it("links every open-source contribution to its pull requests, merged first", () => {
    expect(new Set(contributions.map((c) => c.slug)).size).toBe(contributions.length);
    for (const c of contributions) {
      expect(c.pulls.length).toBeGreaterThan(0);
      for (const pr of c.pulls) {
        expect(pr.href).toMatch(new RegExp(`^https://github\\.com/[a-z-]+/[a-z-]+/pull/${pr.number}$`));
      }
    }
    // Projects with merged work, then the ones only in review.
    const order = contributions.map((c) => (c.pulls.some((p) => p.merged) ? 0 : 1));
    expect([...order].sort()).toEqual(order);
    const numbers = contributions.flatMap((c) => c.pulls.map((p) => p.href));
    expect(new Set(numbers).size).toBe(numbers.length);
  });

  it("has the words the page needs for every merged and waiting pull request", () => {
    for (const c of contributions) {
      const merged = c.pulls.filter((p) => p.merged);
      expect(Boolean(c.short), `${c.name}: short`).toBe(merged.length > 0);
      expect(Boolean(c.waiting), `${c.name}: waiting`).toBe(merged.length < c.pulls.length);
      // The section leads with these two, so they must never be work that is only in review.
      if (c.result) expect(merged.length, c.name).toBeGreaterThan(0);
      for (const p of c.pulls) {
        if (p.merged) expect(p.merged).toMatch(/^\d{4}-\d{2}-\d{2}$/);
        if (p.version) expect(p.merged, `#${p.number} is released, so it is merged`).toBeTruthy();
      }
    }
    expect(contributions.filter((c) => c.result).map((c) => c.slug)).toEqual(["material-ui", "ant-design"]);
  });

  // Each expected value was returned by Material UI's own code, before and at the pull request.
  it("shows the results Material UI gave", () => {
    expect(alphaOf([201, 162, 255], 0.4, false)).toBe("rgba(201, , , 0.4)");
    expect(alphaOf([201, 162, 255], 0.4, true)).toBe("rgba(201, 162, 255, 0.4)");
  });

  it("shows Ant Design's own wording, before and after", () => {
    const say = (side: 0 | 1) => tourRows[0].text.map((t) => (typeof t === "string" ? t : t[side])).join("");
    expect(say(0)).toBe("Callback when the step changes. Current is the previous step");
    expect(say(1)).toBe("Callback when the step changes. current is the new step");
    expect(tourRows.filter((r) => r.added).map((r) => r.prop)).toEqual(["steps"]);
  });

  it("says what is merged and what is still in review", () => {
    const merged = { number: 1, href: "", merged: "2026-12-17" };
    const open = { number: 2, href: "https://github.com/a/b/pull/2" };
    expect(statusText({ pulls: [merged] })).toBe("merged");
    expect(statusText({ pulls: [open] })).toBe("in review");
    expect(statusText({ pulls: [merged, open] })).toBe("1 merged, 1 in review");
    expect(mergedText([merged, open])).toBe("Merged 17 December 2026");
    expect(mergedText([merged, { ...merged, merged: "2026-12-01" }])).toBe("2 merged, December 2026");
    expect(mergedText([merged, { ...merged, merged: "2026-11-30" }])).toBe("2 merged");
    expect(starsText(99_571)).toBe("99.6k");
    expect(pullsLink([open])).toBe(open.href);
    expect(pullsLink([open, open])).toBe("https://github.com/a/b/pulls?q=is%3Apr+author%3AShahryartariq");
  });

  it("counts every project in the career chain", () => {
    expect(chainData.find((d) => d.id === "builds")?.title).toBe(`${projects.length} products, shipped`);
  });

  it("seals the client work inside the AmeeqCode job", () => {
    const job = chainData.find((d) => d.id === "ameeqcode")!;
    expect(job.txs.map((t) => [t.title, t.detail])).toEqual(clients.map((c) => [c.name, c.text]));
  });

  it("never links internal client tools", () => {
    const lc = clients.find((c) => c.slug === "lc");
    expect(lc?.href).toBeUndefined();
    expect(lc?.picture).toBeUndefined();
    // The bureau's public site is not the system I built, and the page has to say so.
    expect(clients.find((c) => c.slug === "srb")?.note).toContain("internal");
    expect(JSON.stringify([clients, chainData])).not.toMatch(/srbtest|ameeqcode\.com/);
  });
});

describe("status", () => {
  it("classifies responses", () => {
    expect(classify(true, 200)).toBe("up");
    expect(classify(true, 4000)).toBe("slow");
    expect(classify(false, 200)).toBe("down");
    expect(classify(true, null)).toBe("down");
  });

  it("treats a missing deployment as down, and a blocked check as reachable", () => {
    expect([200, 204, 301, 308].every(reachable)).toBe(true);
    expect([401, 403, 429].every(reachable)).toBe(true);
    expect([404, 410, 500, 502, 503].some(reachable)).toBe(false);
  });

  it("returns one status per project from sample data", async () => {
    process.env.STATUS_SAMPLE_DATA = "1";
    const s = await getStatuses();
    expect(Object.keys(s).sort()).toEqual(projects.map((p) => p.slug).sort());
  });
});

describe("keeping the status fresh", () => {
  const at = Date.parse("2026-12-24T04:28:00.000Z");
  const one = (state: "up" | "slow" | "down", checkedAt = new Date(at).toISOString()): Statuses[string] => ({
    slug: state,
    state,
    ms: state === "down" ? null : 100,
    checkedAt,
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    process.env.STATUS_SAMPLE_DATA = "1";
  });

  it("asks for a new round only once the last one is over five minutes old", () => {
    const s = { a: one("up") };
    expect(isStale(s, at + STATUS_TTL_MS)).toBe(false);
    expect(isStale(s, at + STATUS_TTL_MS + 1)).toBe(true);
    expect(isStale({}, at)).toBe(false);
  });

  it("lets the CDN keep a round only until it is five minutes old", () => {
    const s = { a: one("up"), b: one("up", new Date(at + 2000).toISOString()) };
    expect(secondsLeft(s, at)).toBe(300);
    expect(secondsLeft(s, at + 240_000)).toBe(60);
    expect(secondsLeft(s, at + 900_000)).toBe(1);
  });

  it("counts slow sites as up, and shows the date with the time", () => {
    expect(countUp({ a: one("up"), b: one("slow"), c: one("down") })).toEqual({ up: 2, total: 3 });
    expect(checkedLabel("2026-12-24T04:08:59.000Z")).toBe("Dec 24, 04:08 UTC");
  });

  it("tries a failed check once more before calling a site down", async () => {
    const flaky = vi.fn().mockRejectedValueOnce(new Error("timeout")).mockResolvedValue(new Response("ok"));
    vi.stubGlobal("fetch", flaky);
    expect((await check("a", "https://a.example")).state).toBe("up");
    expect(flaky).toHaveBeenCalledTimes(2);

    const gone = vi.fn().mockImplementation(async () => new Response("", { status: 404 }));
    vi.stubGlobal("fetch", gone);
    expect(await check("b", "https://b.example")).toMatchObject({ state: "down", ms: null });
    expect(gone).toHaveBeenCalledTimes(2);
  });

  it("keeps the better of two answers when the first one is slow", async () => {
    const clock = vi.spyOn(performance, "now");
    [0, 4000, 4000, 4120].forEach((t) => clock.mockReturnValueOnce(t));
    vi.stubGlobal("fetch", vi.fn().mockImplementation(async () => new Response("ok")));
    expect(await check("a", "https://a.example")).toMatchObject({ state: "up", ms: 120 });
    clock.mockRestore();
  });

  it("shares one round between requests for five minutes", async () => {
    delete process.env.STATUS_SAMPLE_DATA;
    const site = vi.fn().mockImplementation(async () => new Response("ok"));
    vi.stubGlobal("fetch", site);
    await Promise.all([getFreshStatuses(at), getFreshStatuses(at + 1000)]);
    await getFreshStatuses(at + STATUS_TTL_MS - 1);
    expect(site).toHaveBeenCalledTimes(projects.length);
    await getFreshStatuses(at + STATUS_TTL_MS);
    expect(site).toHaveBeenCalledTimes(projects.length * 2);
  });
});

describe("command palette search", () => {
  const items: PaletteItem[] = [
    { id: "a", label: "Satscope", hint: "Open live site", action: "https://x", keywords: "bitcoin" },
    { id: "b", label: "Projects", hint: "Section", action: "#projects" },
  ];
  it("matches label, hint and keywords, all words", () => {
    expect(filterItems(items, "")).toHaveLength(2);
    expect(filterItems(items, "bitcoin").map((i) => i.id)).toEqual(["a"]);
    expect(filterItems(items, "sat live").map((i) => i.id)).toEqual(["a"]);
    expect(filterItems(items, "SECTION").map((i) => i.id)).toEqual(["b"]);
    expect(filterItems(items, "nothing")).toEqual([]);
  });
});

describe("pages", () => {
  const paths = ["/", ...pages.map((p) => p.path), ...projects.map((p) => projectPath(p.slug))];

  it("gives every page its own address, title and a description that fits a search result", () => {
    expect(new Set(paths).size).toBe(paths.length);
    expect(new Set(pages.map((p) => p.title)).size).toBe(pages.length);
    for (const p of pages) expect(p.description.length, p.path).toBeLessThanOrEqual(160);
    for (const p of projects) expect(p.pitch.length, p.name).toBeLessThanOrEqual(160);
  });

  it("points each page's canonical address and preview at itself", () => {
    const m = pageMetadata(page("/open-source"));
    expect(m.alternates?.canonical).toBe("/open-source");
    expect(m.openGraph).toMatchObject({ url: "/open-source", title: "Open source | Muhammad Shehryar Tariq" });
  });

  it("sends every section of the old single page to a page that exists", () => {
    const old = ["fullstack", "ai", "blockchain", "security", "projects", "skyline", "experience", "clients", "opensource", "about", "contact"];
    expect(Object.keys(oldSections)).toEqual(old);
    for (const to of Object.values(oldSections)) expect(paths).toContain(to.split("#")[0]);
  });

  it("finds every page and project in Jump to, once", () => {
    const ids = paletteItems.map((i) => i.id);
    expect(new Set(ids).size).toBe(ids.length);
    const actions = paletteItems.map((i) => i.action);
    for (const path of paths) expect(actions.filter((a) => a === path), path).toHaveLength(1);
  });
});

describe("project pages", () => {
  it("has a full page for every project", () => {
    expect(Object.keys(projectPages).sort()).toEqual(projects.map((p) => p.slug).sort());
    for (const p of projects) {
      const { intro, facts, sections } = projectPages[p.slug];
      expect(intro.length, p.name).toBeGreaterThan(60);
      expect(facts, p.name).toHaveLength(4);
      expect(sections.length, p.name).toBeGreaterThanOrEqual(3);
      expect(sections.some((s) => s.kind === "pairs" && s.title === "How it is put together"), p.name).toBe(true);
    }
  });

  it("never claims tests or public code for Barabar, because its code is private", () => {
    expect(JSON.stringify(projectPages.barabar)).not.toMatch(/\btests?\b|\bCI\b|GitHub|open source/i);
  });

  it("splits Barabar's example bill to the rupee, both ways", () => {
    const sum = (list: number[]) => list.reduce((a, b) => a + b, 0);
    expect(sum(bill.equally)).toBe(bill.total);
    expect(sum(bill.byItem)).toBe(bill.total);
    expect(bill.equally[0] - bill.byItem[0]).toBe(230);
  });
});

describe("contact message", () => {
  const written: Message = { from: "Ayesha", email: "", message: "Hello" };

  it("accepts real addresses and rejects broken ones", () => {
    expect(["a@b.co", "first.last+tag@sub.example.org"].every(looksLikeEmail)).toBe(true);
    expect(["not-an-email", "a@b", "a b@c.com", "@c.com", "a@.com "].some(looksLikeEmail)).toBe(false);
  });

  it("never offers a mail link that is too long to open", () => {
    const link = (message: string) => mailLink("me@example.com", { ...written, message });
    expect(link("Hello, we have a role for you.").complete).toBe(true);
    expect(link("Hello, we have a role for you.").href).toContain("&body=Hello");
    // Spaces and other alphabets grow inside a link, so the length of the text says little.
    for (const text of ["I like it. ".repeat(136), "سلام ".repeat(100)]) {
      expect(text.length).toBeLessThanOrEqual(MESSAGE_MAX);
      const { href, complete } = link(text);
      expect(complete).toBe(false);
      expect(href).toBe("mailto:me@example.com?subject=Message%20from%20Ayesha");
    }
    for (let n = 0; n <= MESSAGE_MAX; n += 50) expect(link("a b".repeat(n / 3)).href.length).toBeLessThanOrEqual(MAILTO_MAX);
  });

  it("offers the same email as plain text", () => {
    const text = asText("me@example.com", { ...written, email: "a@b.co" });
    expect(text).toBe("To: me@example.com\nSubject: Message from Ayesha\n\nHello\n\nAyesha\na@b.co");
    const { href } = mailLink("me@example.com", { ...written, message: "Hi & bye" });
    expect(decodeURIComponent(href.split("&body=")[1])).toBe("Hi & bye\n\nAyesha");
  });
});
