import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("next/cache", () => ({ unstable_cache: (fn: unknown) => fn }));

import { filterItems, type PaletteItem } from "@/components/CommandPalette";
import { chainData } from "@/data/chain";
import { clients } from "@/data/clients";
import { contributions, statusText } from "@/data/opensource";
import { projects } from "@/data/projects";
import { alphaOf, autoRuns, pullDemos, twMergeOf } from "@/data/pull-demos";
import letters from "@/data/letters.json";
import { SECTIONS } from "@/components/Header";
import { asText, looksLikeEmail, mailLink, MAILTO_MAX, MESSAGE_MAX, type MessageBlock } from "@/lib/mine-message";
import { check, classify, getFreshStatuses, getStatuses, reachable } from "@/lib/status";
import { checkedLabel, countUp, isStale, secondsLeft, STATUS_TTL_MS, type Statuses } from "@/lib/status-shared";

describe("content", () => {
  it("has unique project slugs with https links", () => {
    expect(new Set(projects.map((p) => p.slug)).size).toBe(projects.length);
    for (const p of projects) {
      expect(p.url).toMatch(/^https:\/\//);
      expect(p.repo).toMatch(/^https:\/\/github\.com\/Shahryartariq\/[a-z]+$/);
    }
    expect(projects.filter((p) => p.featured)).toHaveLength(2);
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

  it("has a demo for every pull request, and none left over", () => {
    const numbers = contributions.flatMap((c) => c.pulls.map((p) => p.number));
    expect(Object.keys(pullDemos).map(Number).sort()).toEqual([...numbers].sort());
  });

  it("has letters for every name in the open source pile", () => {
    expect(Object.keys(letters.words).sort()).toEqual(contributions.map((c) => c.name).sort());
    for (const spots of Object.values(letters.words)) {
      for (const [ch] of spots) expect(letters.letters).toHaveProperty(ch as string);
    }
  });

  // The page puts dark text on these colours, at WCAG's contrast for normal text.
  it("has project colours that dark text can be read on", () => {
    const luminance = (hex: string) => {
      const [r, g, b] = [1, 3, 5].map((i) => {
        const v = parseInt(hex.slice(i, i + 2), 16) / 255;
        return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
      });
      return 0.2126 * r + 0.7152 * g + 0.0722 * b;
    };
    expect(new Set(contributions.map((c) => c.color)).size).toBe(contributions.length);
    for (const c of contributions) {
      expect((luminance(c.color) + 0.05) / (luminance("#0a1a2f") + 0.05), c.name).toBeGreaterThan(4.5);
    }
  });

  // Each expected value was returned by the project's own code, before and at the pull request.
  it("shows the results the real libraries gave", () => {
    expect(alphaOf([201, 162, 255], 0.4, false)).toBe("rgba(201, , , 0.4)");
    expect(alphaOf([201, 162, 255], 0.4, true)).toBe("rgba(201, 162, 255, 0.4)");
    expect(twMergeOf(777, 16, false).kept).toEqual(["translate-none", "translate-x-16"]);
    expect(twMergeOf(777, 16, true).kept).toEqual(["translate-x-16"]);
    expect(twMergeOf(783, 150, false).kept).toEqual(["scale-none", "scale-x-150"]);
    expect(twMergeOf(783, 150, true).kept).toEqual(["scale-x-150"]);
    expect(twMergeOf(784, "", true).kept).toEqual(["line-clamp-2"]);
    expect(twMergeOf(818, "sky", false).kept).toEqual(["decoration-clone"]);
    expect(twMergeOf(818, "sky", true).kept).toEqual(["decoration-sky-500", "decoration-clone"]);
    expect(autoRuns.map((r) => [r.before.length, r.after.length])).toEqual([[4, 38], [4, 38]]);
  });

  it("says what is merged and what is still in review", () => {
    const merged = { number: 1, href: "", merged: true };
    const open = { number: 2, href: "" };
    expect(statusText({ pulls: [merged] })).toBe("merged");
    expect(statusText({ pulls: [open] })).toBe("in review");
    expect(statusText({ pulls: [merged, open] })).toBe("1 merged, 1 in review");
  });

  it("counts and names every project in the timeline", () => {
    const builds = chainData.find((d) => d.id === "builds")!;
    expect(builds.title).toBe(`${projects.length} products, shipped`);
    const named = builds.txs.map((t) => t.title).join(" ");
    for (const p of projects) expect(named).toContain(p.name);
  });

  it("never links internal client tools", () => {
    expect(clients.find((c) => c.slug === "lc")?.href).toBeUndefined();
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

describe("message block", () => {
  it("builds a mailto with the block in the body", async () => {
    const { mailto, messagePayload } = await import("@/lib/mine-message");
    const block = { height: 7, prev: "0000ab", from: "Ayesha", email: "a@acme.io", message: "Hi & bye", time: "2026-11-11T08:00:00.000Z" };
    const url = mailto("me@x.com", block, 42, "0000ff");
    expect(url.startsWith("mailto:me@x.com?subject=Message%20from%20Ayesha&body=")).toBe(true);
    const body = decodeURIComponent(url.split("&body=")[1]);
    expect(body).toContain("Hi & bye");
    expect(body).toContain("nonce  42");
    expect(body).toContain("reply  a@acme.io");
    expect(JSON.parse(messagePayload(block, 3))).toMatchObject({ height: 7, prev: "0000ab", nonce: 3 });
  });
});

describe("navigation", () => {
  it("lists every section once, with the skyline included", () => {
    const ids = SECTIONS.map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids).toEqual(["fullstack", "skyline", "experience", "projects", "clients", "opensource", "about", "contact"]);
  });
});

describe("contact message", () => {
  const block: MessageBlock = {
    height: 8,
    prev: "0".repeat(64),
    from: "Ayesha",
    email: "",
    message: "x".repeat(MESSAGE_MAX),
    time: "2026-11-13T00:00:00.000Z",
  };

  it("accepts real addresses and rejects broken ones", () => {
    expect(["a@b.co", "first.last+tag@sub.example.org"].every(looksLikeEmail)).toBe(true);
    expect(["not-an-email", "a@b", "a b@c.com", "@c.com", "a@.com "].some(looksLikeEmail)).toBe(false);
  });

  it("never offers a mail link that is too long to open", () => {
    const hash = "0000" + "a".repeat(60);
    const link = (message: string) => mailLink("me@example.com", { ...block, message }, 123456, hash);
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
    const text = asText("me@example.com", { ...block, message: "Hello", email: "a@b.co" }, 7, "0000ab");
    expect(text).toMatch(/^To: me@example\.com\nSubject: Message from Ayesha\n\nHello\n/);
    expect(text).toContain("reply  a@b.co");
  });
});
