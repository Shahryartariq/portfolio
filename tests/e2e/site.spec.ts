import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { oldSections, pages, projectPath } from "../../src/data/pages";
import { projects } from "../../src/data/projects";

const projectPaths = projects.map((p) => projectPath(p.slug));
const everyPath = ["/", ...pages.map((p) => p.path), ...projectPaths];
/** One of each kind of page, for the slower checks. */
const kinds = ["/", ...pages.map((p) => p.path), "/projects/barabar", "/projects/listzero"];

test.describe("pages", () => {
  test("the home page is the short version, and leads to every other page", async ({ page }) => {
    const errors: string[] = [];
    page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Muhammad Shehryar Tariq");
    await expect(page.locator("article .tour-say > p")).toHaveText(["Barabar", "Satscope", "Bitebox"]);
    await expect(page.locator(".deck-head")).toContainText("built by me, every one live");
    await expect(page.locator(".home-jobs h3").first()).toHaveText("VisionTech");
    await expect(page.locator(".home-fixes .oss-merged")).toHaveText(["2 merged", "Merged", "3 merged", "Merged"]);
    const main = page.locator("main");
    for (const [name, url] of [
      ["See my projects", "/projects"],
      ["Contact me", "/contact"],
      [/See how I built it ?: Barabar/, "/projects/barabar"],
      [/See how I built it ?: Satscope/, "/projects/satscope"],
      [/See how I built it ?: Bitebox/, "/projects/bitebox"],
      [/See all 14 projects/, "/projects"],
      [/See all 13 pull requests/, "/open-source"],
      ["See my full experience", "/experience"],
      ["Send me a message", "/contact"],
      ["shahryartariq57@gmail.com", "mailto:shahryartariq57@gmail.com"],
    ] as const) {
      await expect(main.getByRole("link", { name })).toHaveAttribute("href", url);
    }
    expect(errors).toEqual([]);
  });

  test("every page opens without errors, with one h1 and its own title and address", async ({ page }) => {
    test.slow();
    const errors: string[] = [];
    page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
    page.on("pageerror", (e) => errors.push(e.message));
    const titles = new Set<string>();
    const descriptions = new Set<string>();
    for (const path of everyPath) {
      expect((await page.goto(path))?.status(), path).toBe(200);
      await expect(page.locator("h1"), path).toHaveCount(1);
      const url = path === "/" ? "https://shehryartariq.me" : `https://shehryartariq.me${path}`;
      await expect(page.locator('link[rel="canonical"]'), path).toHaveAttribute("href", url);
      await expect(page.locator('meta[property="og:url"]'), path).toHaveAttribute("content", url);
      titles.add(await page.title());
      descriptions.add((await page.locator('meta[name="description"]').getAttribute("content"))!);
      expect(errors, path).toEqual([]);
    }
    expect(titles.size).toBe(everyPath.length);
    expect(descriptions.size).toBe(everyPath.length);
    expect(titles).toContain("Barabar | Muhammad Shehryar Tariq");
  });

  test("the menu opens each page and marks where you are", async ({ page, isMobile }) => {
    await page.goto("/");
    const nav = page.getByRole("navigation", { name: "Pages", exact: true });
    const menu = page.getByRole("button", { name: "Menu" });
    if (!isMobile) await expect(menu).toBeHidden();
    for (const p of pages) {
      if (isMobile) {
        await expect(nav).toBeHidden();
        await menu.click();
        await expect(menu).toHaveAttribute("aria-expanded", "true");
      }
      await nav.getByRole("link", { name: p.label, exact: true }).click();
      await expect(page).toHaveURL(new RegExp(`${p.path}$`));
      await expect(page).toHaveTitle(`${p.title} | Muhammad Shehryar Tariq`);
      await expect(page.locator("nav.nav [aria-current=page]")).toHaveText(p.label);
      // A new page starts at its top.
      await expect.poll(() => page.evaluate(() => scrollY)).toBe(0);
    }
    if (isMobile) {
      await menu.click();
      await page.keyboard.press("Escape");
      await expect(nav).toBeHidden();
      await expect(menu).toBeFocused();
      await menu.click();
      await page.locator("footer").click();
      await expect(nav).toBeHidden();
    }
  });

  test("links to the old single page still arrive at the right place", async ({ page }) => {
    for (const [old, now] of Object.entries(oldSections)) {
      await page.goto("about:blank");
      await page.goto(`/#${old}`);
      await expect(page).toHaveURL(new RegExp(`${now}$`));
      const part = now.split("#")[1];
      if (part) await expect(page.locator(`#${part}`)).toBeInViewport();
    }
    // Any other part of the home page is left alone.
    await page.goto("/#main");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Muhammad Shehryar Tariq");
  });

  test("a project opens its own page, which leads on to the next", async ({ page }) => {
    await page.goto("/projects");
    // The link covers the whole band, so a click on the picture lands on it.
    await page.locator("article", { hasText: "Barabar" }).locator("img:visible").first().click({ force: true });
    await expect(page).toHaveURL(/\/projects\/barabar$/);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Split bills with friends and see who pays whom");
    const main = page.locator("main");
    await expect(main.getByRole("link", { name: /Open Barabar/ })).toHaveAttribute("href", "https://usebarabar.com");
    await expect(main.getByRole("link", { name: /See the code/ })).toHaveCount(0);
    await main.getByRole("link", { name: /Next project: Satscope/ }).click();
    await expect(page).toHaveURL(/\/projects\/satscope$/);
    await expect(main.getByRole("link", { name: /See the code/ })).toHaveAttribute(
      "href",
      "https://github.com/Shahryartariq/satscope",
    );
    await main.getByRole("link", { name: "All projects" }).click();
    await expect(page).toHaveURL(/\/projects$/);
    expect((await page.goto("/projects/nope"))?.status()).toBe(404);
  });

  test("Barabar's page splits the same bill two ways", async ({ page }) => {
    await page.goto("/projects/barabar");
    const shares = page.locator(".split-bars b");
    await expect(shares).toHaveText(["Rs 1,265", "Rs 1,265", "Rs 1,955"]);
    await page.getByRole("button", { name: "Equally" }).click();
    await expect(shares).toHaveText(["Rs 1,495", "Rs 1,495", "Rs 1,495"]);
    await page.getByRole("button", { name: "By who had what" }).click();
    await expect(shares).toHaveText(["Rs 1,265", "Rs 1,265", "Rs 1,955"]);
  });

  test("project screens load, in the theme of the page", async ({ page }) => {
    test.slow();
    await page.emulateMedia({ colorScheme: "light" });
    for (const path of projectPaths) {
      await page.goto(path);
      const pictures = page.locator("main img:visible");
      expect(await pictures.count(), path).toBeGreaterThan(1);
      for (const picture of await pictures.all()) {
        await picture.scrollIntoViewIfNeeded();
        await expect.poll(() => picture.evaluate((i: HTMLImageElement) => i.complete && i.naturalWidth), path).toBeGreaterThan(0);
      }
    }
    await page.goto("/projects/barabar");
    await expect(page.locator(".project-hero > .screen .only-light")).toBeVisible();
    await expect(page.locator(".project-hero > .screen .only-dark")).toBeHidden();
    // The theme button wins over the device: one press is light, the next is dark.
    const button = page.getByRole("button", { name: /Change theme/ });
    await button.click();
    await button.click();
    await expect(page.locator(".project-hero > .screen .only-dark")).toBeVisible();
    await expect(page.locator(".project-hero > .screen .only-light")).toBeHidden();
  });

  test("picking an area on the home page changes the 3D object", async ({ page }) => {
    await page.goto("/");
    const stage = page.locator(".home-stage");
    for (const [name, shape] of [["AI", "ai"], ["Security", "security"], ["Full-stack", "fullstack"], ["Blockchain", "blockchain"]]) {
      const button = page.locator(".home-areas").getByRole("button", { name, exact: true });
      await button.click();
      await expect(button).toHaveAttribute("aria-pressed", "true");
      await expect(stage).toHaveAttribute("data-shape", shape);
    }
    // It stays on the choice instead of playing on.
    await page.waitForTimeout(6500);
    await expect(stage).toHaveAttribute("data-shape", "blockchain");
    await expect(page.locator(".home-say")).toContainText("Wallet tools");
  });

  test("the 3D object goes round the four areas by itself, and starts again", async ({ page }) => {
    test.slow();
    await page.goto("/");
    const stage = page.locator(".home-stage");
    await stage.locator("[data-cloud]").scrollIntoViewIfNeeded();
    for (const [shape, name] of [["fullstack", "Full-stack"], ["ai", "AI"], ["blockchain", "Blockchain"], ["security", "Security"], ["fullstack", "Full-stack"]]) {
      await expect(stage).toHaveAttribute("data-shape", shape, { timeout: 9000 });
      await expect(stage.locator("[aria-pressed=true]")).toHaveText(name);
    }
  });

  test("scrolling shows one product at a time beside the laptop", async ({ page }) => {
    const errors: string[] = [];
    page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto("/");
    await expect(page.locator(".story")).toHaveAttribute("data-ready", "", { timeout: 15_000 });
    const panels = page.locator("[data-panel]");
    for (let i = 0; i < 3; i++) {
      await page.evaluate((i) => {
        const tour = document.querySelector<HTMLElement>("[data-tour]")!;
        const top = tour.getBoundingClientRect().top + scrollY;
        scrollTo({ top: top + (i / 2) * (tour.offsetHeight - innerHeight), behavior: "instant" });
      }, i);
      for (let j = 0; j < 3; j++) await expect(panels.nth(j)).toHaveCSS("opacity", i === j ? "1" : "0");
      await expect(panels.nth(i).getByRole("link")).toBeInViewport();
    }
    // The laptop stays with the products and never covers what follows them.
    await page.evaluate(() => scrollTo({ top: document.body.scrollHeight, behavior: "instant" }));
    const gap = await page.evaluate(
      () => document.querySelector(".home-more")!.getBoundingClientRect().top - document.querySelector(".story-pin")!.getBoundingClientRect().bottom,
    );
    expect(gap).toBeGreaterThanOrEqual(-1);
    expect(errors).toEqual([]);
  });

  /** Brings the other projects to the middle of the window, once the 3D above has taken its room. */
  const toDeck = async (page: Page, pinned = true) => {
    await page.goto("/");
    if (pinned) await expect(page.locator(".story")).toHaveAttribute("data-pinned", "");
    await page.locator(".deck").evaluate((el) => el.scrollIntoView({ block: "center", behavior: "instant" }));
    await expect(page.locator(".deck-stage a").first()).toBeInViewport({ ratio: 0.9 });
  };

  test("the other projects turn by their arrows and by dragging, and each opens its project", async ({ page }) => {
    await toDeck(page);
    const deck = page.locator(".deck");
    const links = deck.getByRole("link");
    const name = deck.locator(".deck-say b");
    await expect(links).toHaveCount(11);
    const names = await links.allTextContents();
    await deck.getByRole("button", { name: "Previous project" }).click();
    await expect(name).toHaveText(names[10]);
    const more = deck.getByRole("button", { name: "Next project" });
    for (const next of names) {
      await more.click();
      await expect(name).toHaveText(next);
    }
    // Dragging turns the row and never opens a project.
    const at = async () => (await links.nth(names.indexOf((await name.textContent())!)).boundingBox())!;
    await page.waitForTimeout(1200); // the last turn settles
    const box = await at();
    const y = box.y + box.height / 2;
    await page.mouse.move(box.x + box.width * 0.7, y);
    await page.mouse.down();
    await page.mouse.move(box.x + box.width * 0.1, y, { steps: 12 });
    await page.waitForTimeout(150); // held still, so it isn't a flick
    await page.mouse.up();
    await expect(name).toHaveText(names[0]);
    await expect(page).toHaveURL("/");
    // Once taken over, it no longer turns by itself.
    await page.mouse.move(2, 2);
    await page.waitForTimeout(4500);
    await expect(name).toHaveText(names[0]);
    const middle = await at();
    await page.mouse.click(middle.x + middle.width / 2, middle.y + middle.height / 2);
    await expect(page).toHaveURL("/projects/skycast");
  });

  test("the other projects turn by themselves until the keyboard takes over", async ({ page, isMobile }) => {
    await toDeck(page);
    const links = page.locator(".deck").getByRole("link");
    const name = page.locator(".deck-say b");
    await expect(name).toHaveText((await links.nth(1).textContent())!, { timeout: 12_000 });
    if (isMobile) return; // phones have no Tab key
    await links.nth(4).focus();
    await page.keyboard.press("Tab");
    await expect(links.nth(5)).toBeFocused();
    await expect(name).toHaveText((await links.nth(5).textContent())!);
    await expect(links.nth(5)).toBeInViewport({ ratio: 0.9 });
  });

  test("the page ends with the words made of points", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { name: "Let’s talk" })).toHaveCount(1);
    await expect(page.locator(".closing")).toHaveAttribute("data-points", "");
    await expect(page.locator(".closing canvas")).toHaveCount(1);
    await page.locator(".closing").getByRole("link", { name: "Send me a message" }).click();
    await expect(page).toHaveURL("/contact");
  });

  test("with less motion the projects stay still and the ending is plain words", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await toDeck(page, false);
    const links = page.locator(".deck").getByRole("link");
    const name = page.locator(".deck-say b");
    await page.waitForTimeout(4500);
    await expect(name).toHaveText((await links.first().textContent())!);
    await page.getByRole("button", { name: "Next project" }).click();
    await expect(name).toHaveText((await links.nth(1).textContent())!);
    await expect(page.locator(".closing canvas")).toHaveCount(0);
    await expect(page.locator(".closing-words")).toHaveCSS("opacity", "1");
  });

  test("tabbing to a product's link brings that product up", async ({ page, isMobile }) => {
    test.skip(isMobile, "phones have no Tab key");
    await page.goto("/");
    await expect(page.locator(".story")).toHaveAttribute("data-pinned", "");
    await page.getByRole("button", { name: "Security", exact: true }).focus();
    for (const name of ["Barabar", "Satscope", "Bitebox"]) {
      await page.keyboard.press("Tab");
      await expect(page.getByRole("link", { name: new RegExp(`See how I built it ?: ${name}`) })).toBeFocused();
      await expect(page.locator("[data-panel]", { hasText: name })).toHaveCSS("opacity", "1");
    }
  });

  test("the products are a plain list with pictures when motion or 3D isn't wanted", async ({ page }) => {
    const plain = async () => {
      await expect(page.locator(".story")).not.toHaveAttribute("data-pinned", /.*/);
      const pictures = page.locator(".tour-shot");
      await expect(pictures).toHaveCount(3);
      for (const picture of await pictures.all()) {
        await picture.scrollIntoViewIfNeeded();
        await expect(picture).toBeVisible();
        await expect.poll(() => picture.evaluate((i: HTMLImageElement) => i.naturalWidth)).toBeGreaterThan(0);
      }
      for (const panel of await page.locator("[data-panel]").all()) await expect(panel).toHaveCSS("opacity", "1");
    };
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    await plain();
    // The shapes don't change by themselves either.
    await page.waitForTimeout(6500);
    await expect(page.locator(".home-stage")).toHaveAttribute("data-shape", "fullstack");
    // A browser that can't draw 3D: the worker fails to start.
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.addInitScript(() => {
      window.Worker = class {
        constructor() {
          throw new Error("no worker");
        }
      } as unknown as typeof Worker;
    });
    await page.goto("/");
    await expect(page.locator(".story")).toHaveAttribute("data-failed", "");
    await plain();
  });

  test("the experience page shows every job open, newest first, with client work inside its job", async ({ page }) => {
    await page.goto("/experience");
    await expect(page.locator(".job h2")).toHaveText([/^VisionTech/, /^Fiverr and Upwork/, /^Devsinc/, /^Plutus/, /^AmeeqCode/]);
    await expect(page.locator(".job-now")).toHaveCount(2);
    await expect(page.locator(".jobs").getByRole("link", { name: /14 products of my own/ })).toHaveAttribute("href", "/projects");
    const job = page.getByRole("article", { name: /AmeeqCode/ });
    await expect(job).toContainText("Jun 2023 to Feb 2025");
    await expect(job.locator("#clients h3")).toHaveText(["Shariyah Review Bureau", "LC Management", "ICSI"]);
    for (const site of ["shariyah.net", "icsi.com.pk"])
      await expect(job.getByRole("link", { name: `Visit ${site}` })).toHaveAttribute("href", `https://${site}/`);
    // The bureau's website isn't what I built, so the page says so. The internal tool has no picture.
    await expect(job).toContainText("The system I built is internal.");
    const pictures = job.getByRole("img");
    await expect(pictures).toHaveCount(2);
    for (const picture of await pictures.all()) {
      await picture.scrollIntoViewIfNeeded();
      await expect.poll(() => picture.evaluate((i: HTMLImageElement) => i.naturalWidth)).toBeGreaterThan(0);
    }
    await expect(page.locator("#medals")).toContainText("Thesis: smart contract for secure federated learning");
  });

  test("checks the experience entries in the browser", async ({ page }) => {
    await page.goto("/experience");
    await expect(page.locator(".seal .mono").first()).toBeHidden();
    await page.getByRole("button", { name: "Check it in your browser" }).click();
    await expect(page.locator(".verify-result")).toHaveText("All 8 entries match.");
    await page.getByText("Show the SHA-256 hashes").click();
    await expect(page.locator(".seal .mono")).toHaveCount(8);
    await expect(page.locator(".seal .mono").first()).toHaveText(/^0000[0-9a-f]{60}$/);
  });

  test("the contact form checks the fields, then opens an email with the message", async ({ page }) => {
    await page.goto("/contact");
    const send = page.getByRole("button", { name: "Send message" });
    const message = page.getByLabel("Message", { exact: true });
    await expect(page.locator(".contact-send")).toContainText("Opens your email app");
    await send.click();
    await expect(page.locator(".field-error")).toHaveText("Add your name so I know who the message is from.");
    await expect(page.getByLabel("Your name")).toBeFocused();
    await page.getByLabel("Your name").fill("Ayesha from Acme");
    await message.fill("We'd like to talk about a Rust role.");
    await page.getByLabel(/Your email/).fill("not-an-email");
    await send.click();
    await expect(page.locator(".field-error")).toContainText("doesn\u2019t look right");
    await expect(page.getByLabel(/Your email/)).toHaveAttribute("aria-invalid", "true");
    await expect(page.getByLabel(/Your email/)).toBeFocused();
    await expect(page.locator(".contact-after")).toHaveCount(0);
    await page.getByLabel(/Your email/).fill("ayesha@acme.example");
    await send.click();
    await expect(page.locator(".field-error")).toHaveCount(0);
    await expect(page.locator(".contact-send")).toContainText("Your email app should be open now. Press send there.");
    const again = page.getByRole("link", { name: "Open the email again" });
    const href = decodeURIComponent((await again.getAttribute("href"))!);
    expect(href).toBe(
      "mailto:shahryartariq57@gmail.com?subject=Message from Ayesha from Acme&body=We'd like to talk about a Rust role.\n\nAyesha from Acme\nayesha@acme.example",
    );
    // What was typed stays, and changing it takes the old link away.
    await expect(message).toHaveValue("We'd like to talk about a Rust role.");
    await message.fill("Something else");
    await expect(again).toHaveCount(0);
  });

  test("a message too long for a mail link is copied instead of lost", async ({ page, context }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await page.goto("/contact");
    const message = "We have a role for you. ".repeat(60).trim();
    await page.getByLabel("Your name").fill("Ayesha");
    await page.getByLabel("Message", { exact: true }).fill(message);
    await page.getByRole("button", { name: "Send message" }).click();
    await expect(page.locator(".contact-send")).toContainText("too long to open in an email");
    await expect(page.getByRole("link", { name: "Open an email to paste into" })).toHaveAttribute(
      "href",
      "mailto:shahryartariq57@gmail.com?subject=Message%20from%20Ayesha",
    );
    await page.getByRole("button", { name: "Copy the message" }).click();
    await expect(page.getByRole("button", { name: "Copied" })).toBeVisible();
    expect(await page.evaluate(() => navigator.clipboard.readText())).toContain(message);
    // With the clipboard blocked, the text is shown and selected instead.
    await page.evaluate(() => {
      navigator.clipboard.writeText = () => Promise.reject(new Error("blocked"));
    });
    await page.getByRole("button", { name: "Copied" }).click();
    await expect(page.getByLabel(/Your browser blocked copying/)).toBeFocused();
    expect(await page.evaluate(() => window.getSelection()?.toString())).toContain(message);
  });

  test("replaces an old project status when someone arrives", async ({ page }) => {
    // The page is built with sample checks from Nov 11, so it has to ask for new ones.
    await page.route("**/api/status", async (route) => {
      const sites = await (await route.fetch()).json();
      for (const s of Object.values<{ checkedAt: string }>(sites)) s.checkedAt = new Date().toISOString();
      sites.skycast = { ...sites.skycast, state: "down", ms: null };
      await route.fulfill({ json: sites });
    });
    await page.goto("/projects");
    await expect(page.getByTestId("down-skycast")).toHaveText("Not responding");
    await expect(page.locator("[data-testid^=down-]")).toHaveCount(1);
    // The headline doesn't claim more than the checks show.
    await expect(page.locator("#projects-title")).toHaveText("I shipped 14 products. 13 are live right now.");
    await expect(page.locator(".status-line")).toContainText("13 of 14 up");
    await expect(page.locator(".status-line")).not.toContainText("Nov 11");
    // The project's own page and the home page say the same.
    await page.goto("/projects/skycast");
    await expect(page.locator("main").getByTestId("down-skycast")).toHaveText("Not responding");
    await page.goto("/");
    await expect(page.locator(".deck-head")).toContainText("built by me, 13 live right now");
  });

  test("keeps the saved status, with its date, when a new check isn't possible", async ({ page }) => {
    await page.route("**/api/status", (route) => route.abort());
    await page.goto("/projects");
    await expect(page.locator(".status-line")).toHaveText(/14 of 14 up\s*Last checked Nov 11, 07:00 UTC/);
  });

  test("tapping a building on a phone shows its day", async ({ page, isMobile }) => {
    test.skip(!isMobile, "a mouse hovers instead");
    await page.goto("/open-source");
    const canvas = page.locator(".skyline-canvas");
    await canvas.scrollIntoViewIfNeeded();
    await expect(page.locator(".skyline")).toHaveAttribute("data-ready", "true", { timeout: 15_000 });
    await expect(page.locator(".skyline-bar .hint-coarse")).toBeVisible();
    await expect(page.locator(".skyline-bar .hint-coarse")).toContainText("Tap a building");
    await expect(async () => {
      for (const fx of [0.9, 0.8, 0.7, 0.6, 0.5]) {
        const box = (await canvas.boundingBox())!;
        await page.touchscreen.tap(box.x + box.width * fx, box.y + box.height * 0.55);
        await page.waitForTimeout(200);
        if (await page.locator(".skyline-tip").count()) break;
      }
      await expect(page.locator(".skyline-tip")).toContainText(/contribution/);
    }).toPass({ timeout: 15_000 });
    // It stays after the finger is lifted, and inside the screen.
    await page.waitForTimeout(400);
    const tip = (await page.locator(".skyline-tip").boundingBox())!;
    expect(tip.x).toBeGreaterThanOrEqual(0);
    expect(tip.x + tip.width).toBeLessThanOrEqual(page.viewportSize()!.width);
  });

  test("has no internal links to client systems", async ({ request }) => {
    for (const path of everyPath) {
      const html = await (await request.get(path)).text();
      expect(html, path).not.toMatch(/srbtest|ameeqcode\.com/);
    }
  });

  test("the hero name doesn't shift the layout when the canvas takes over", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator(".hash-name")).toHaveAttribute("data-ready", "true");
    const shift = await page.evaluate(
      () =>
        new Promise<number>((resolve) => {
          let total = 0;
          new PerformanceObserver((list) => {
            for (const e of list.getEntries() as (PerformanceEntry & { value: number; hadRecentInput: boolean })[])
              if (!e.hadRecentInput) total += e.value;
          }).observe({ type: "layout-shift", buffered: true });
          setTimeout(() => resolve(total), 500);
        }),
    );
    expect(shift).toBeLessThan(0.01);
  });

  test("the tools I work with are grouped, with logos that suit the theme", async ({ page }) => {
    for (const theme of ["dark", "light"] as const) {
      await page.emulateMedia({ colorScheme: theme });
      await page.goto("/about");
      const panel = page.getByRole("article", { name: "What I work with" });
      await panel.scrollIntoViewIfNeeded();
      await expect(panel.locator("h3")).toHaveText(["Languages", "Frontend", "Backend", "Data", "Web3", "Ops"]);
      await expect(panel.locator("li")).toHaveCount(33);
      // One logo for each linked tool, and never the one made for the other theme.
      const shown = panel.locator("li img:visible");
      await expect(shown).toHaveCount(26);
      await expect(panel.locator(`img.on-${theme === "dark" ? "light" : "dark"}:visible`)).toHaveCount(0);
      for (const img of await shown.all()) {
        await img.scrollIntoViewIfNeeded();
        await expect.poll(() => img.evaluate((i: HTMLImageElement) => i.naturalWidth)).toBeGreaterThan(0);
      }
      await expect(panel.getByRole("link", { name: /^Rust/ })).toHaveAttribute("href", "https://www.rust-lang.org");
    }
  });

  test("the 3D object follows the area in view", async ({ page }) => {
    await page.goto("/about");
    const stage = page.locator(".stage3d");
    await expect(stage).toHaveAttribute("data-shape", "core");
    for (const id of ["fullstack", "ai", "blockchain", "security"]) {
      await page.evaluate((id) => {
        const el = document.getElementById(id)!;
        const line = window.innerWidth <= 860 ? 0.64 : 0.5;
        window.scrollTo(0, el.getBoundingClientRect().top + scrollY - innerHeight * line + 40);
      }, id);
      await expect(stage).toHaveAttribute("data-shape", id);
      await expect(page.locator(`.stage-dots a[data-area=${id}]`)).toHaveAttribute("aria-current", "step");
    }
  });

  test("the 3D object reacts to hover, drag and click", async ({ page, isMobile }) => {
    test.skip(isMobile, "mouse interaction");
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto("/about");
    await expect(page.locator(".stage3d")).toHaveAttribute("data-ready", "true", { timeout: 10_000 });
    await expect(page.locator(".stage3d-hint")).toContainText("Drag to spin it");
    await page.locator(".stage3d-canvas").evaluate((c) => c.scrollIntoView({ block: "center", behavior: "instant" }));
    const box = (await page.locator(".stage3d-canvas").boundingBox())!;
    const cx = box.x + box.width / 2;
    const cy = box.y + box.height / 2;
    await page.mouse.move(cx, cy);
    await page.mouse.down();
    await page.mouse.move(cx + 120, cy + 20, { steps: 6 });
    await expect(page.locator(".stage3d-canvas")).toHaveAttribute("data-dragging", "true");
    await page.mouse.up();
    await expect(page.locator(".stage3d-canvas")).not.toHaveAttribute("data-dragging", /.*/);
    await page.mouse.click(cx, cy);
    await page.mouse.move(box.x - 20, cy);
    expect(errors).toEqual([]);
  });

  test("GitHub skyline shows the stats, a 3D city and an STL download", async ({ page, isMobile }) => {
    await page.goto("/open-source");
    const section = page.locator("#skyline");
    await expect(section.getByRole("heading", { name: "A year on GitHub, in 3D" })).toBeVisible();
    await expect(section.locator(".skyline-stats")).toContainText("1,323");
    await expect(section.locator(".skyline-stats")).toContainText("91 on Nov 5, 2026");
    await expect(section.locator(".heatmap path")).toHaveCount(5);
    await section.scrollIntoViewIfNeeded();
    await expect(section.locator(".skyline")).toHaveAttribute("data-ready", "true", { timeout: 15_000 });
    // The city can be turned from the keyboard.
    const city = section.getByRole("group", { name: /3D city of my GitHub year/ });
    await city.focus();
    await expect(city).toBeFocused();
    await page.keyboard.press("ArrowRight");
    await page.keyboard.press("ArrowLeft");
    await expect(section.locator(".skyline-bar")).toContainText("arrow keys");
    const download = page.waitForEvent("download");
    await section.getByRole("button", { name: /Download for 3D printing/ }).click();
    const file = await download;
    expect(file.suggestedFilename()).toBe("Shahryartariq-github-skyline-2026.stl");
    if (!isMobile) {
      // Hover across the city until a building answers with its day.
      const box = (await section.locator(".skyline-canvas").boundingBox())!;
      await expect(async () => {
        for (const fx of [0.9, 0.85, 0.8, 0.7, 0.6, 0.5]) {
          await page.mouse.move(box.x + box.width * fx, box.y + box.height * 0.55, { steps: 3 });
          await page.waitForTimeout(150);
          if (await section.locator(".skyline-tip").count()) break;
        }
        await expect(section.locator(".skyline-tip")).toContainText(/contribution/);
      }).toPass({ timeout: 15_000 });
    }
  });

  test("projects lead with Barabar and show a real screen of every product", async ({ page }) => {
    await page.goto("/projects");
    const section = page.locator("main");
    await expect(section.getByRole("heading", { level: 1 })).toHaveText("I shipped 14 products. Every one is live.");
    await expect(section.locator(".show-lead")).toContainText("13 of them have tests and public code");
    const bands = section.locator("article");
    await expect(bands.locator(".work-name")).toHaveText([/^Barabar/, /^Satscope/, /^Authforge/, /^Bitebox/]);
    await expect(section.locator(".work-more li")).toHaveCount(10);
    await expect(bands.nth(1).locator(".work-name")).toContainText("Blockchain, Security, Full-stack");
    // Each product is in the row, and has a band or a large picture with a link to its page and to the live app.
    const rest = section.locator("article, .work-tile");
    for (const p of projects) {
      await expect(section.locator(`.row-stage a[href="${projectPath(p.slug)}"]`), p.name).toHaveCount(1);
      await expect(rest.locator(`a[href="${projectPath(p.slug)}"]`), p.name).toHaveCount(1);
      await expect(rest.locator(`a[href="${p.url}"]`), p.name).toHaveCount(1);
    }
    // Every picture loads once it is scrolled to: 14 in the row, 9 in the bands and 20 under them.
    const pictures = section.locator("img:visible");
    await expect(pictures).toHaveCount(43);
    for (const picture of await pictures.all()) {
      await picture.evaluate((el) => el.scrollIntoView({ block: "center", behavior: "instant" }));
      await expect.poll(() => picture.evaluate((i: HTMLImageElement) => i.complete && i.naturalWidth)).toBeGreaterThan(0);
    }
    await expect(section.locator("[data-testid^=down-]")).toHaveCount(0);
  });

  const rowAt = (page: Page) => page.locator(".row-stage li[data-place=open]");

  test("the row opens the project under the pointer, and a click goes to it", async ({ page, isMobile }) => {
    await page.goto("/projects");
    const name = page.locator(".row-name");
    await expect(name).toHaveText("Barabar");
    if (isMobile) {
      // A tap opens a card of the pile, and a second tap goes to its project.
      await page.getByRole("button", { name: "Next project" }).click();
      await expect(name).toHaveText(/Satscope|Authforge/); // it may have gone on by itself just before
      await page.locator(".row-stage").evaluate((el) => el.scrollIntoView({ block: "center", behavior: "instant" }));
      await page.waitForTimeout(1000);
      const card = page.locator(".row-stage li").nth(8);
      const box = (await card.boundingBox())!;
      await page.touchscreen.tap(box.x + box.width / 2, box.y + 10);
      await expect(name).toHaveText("Whisperbox");
      await expect(page).toHaveURL("/projects");
      await page.waitForTimeout(1000);
      await rowAt(page).locator("a").tap();
      await expect(page).toHaveURL("/projects/whisperbox");
      return;
    }
    const stage = (await page.locator(".row-stage").boundingBox())!;
    const y = stage.y + stage.height / 2;
    const seen = new Set<string>();
    for (let x = 100; x < stage.width - 90; x += 40) {
      await page.mouse.move(x, y);
      await page.waitForTimeout(60);
      seen.add((await name.textContent())!);
    }
    expect([...seen]).toEqual(projects.map((p) => p.name));
    // The open card is the one under the pointer, and it stays open.
    await page.mouse.move(stage.width / 2, y);
    await page.waitForTimeout(4000);
    const open = (await name.textContent())!;
    const under = await page.evaluate(([x, y]) => document.elementFromPoint(x, y)?.closest("a")?.getAttribute("aria-label"), [stage.width / 2, y]);
    expect(under).toContain(open);
    await page.mouse.click(stage.width / 2, y);
    await expect(page).toHaveURL(projectPath(projects.find((p) => p.name === open)!.slug));
  });

  test("the row shows one area, and goes on by itself until someone takes over", async ({ page, isMobile }) => {
    await page.goto("/projects");
    const name = page.locator(".row-name");
    await page.locator(".row-stage").scrollIntoViewIfNeeded();
    await expect(name).toHaveText("Satscope", { timeout: 9000 });
    const cards = page.locator(".row-stage li:visible");
    for (const [area, names] of [
      ["AI", ["Bitebox", "Tensorwire", "TidyText"]],
      ["Blockchain", ["Satscope", "Hashwire"]],
      ["Security", ["Satscope", "Authforge", "Whisperbox"]],
    ] as const) {
      await page.getByRole("button", { name: `${area} ${names.length}`, exact: true }).click();
      await expect(cards).toHaveCount(names.length);
      for (const n of names) {
        await expect(name).toHaveText(n);
        await page.getByRole("button", { name: "Next project" }).click();
      }
      await expect(name).toHaveText(names[0]); // it starts again after the last one
    }
    await page.waitForTimeout(3500);
    await expect(name).toHaveText("Satscope");
    if (isMobile) return; // phones have no Tab key
    await page.getByRole("button", { name: "All 14", exact: true }).click();
    await expect(cards).toHaveCount(projects.length);
    await page.locator(".row-stage a").nth(4).focus();
    await page.keyboard.press("Tab");
    await expect(page.locator(".row-stage a").nth(5)).toBeFocused();
    await expect(name).toHaveText(projects[5].name);
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(projectPath(projects[5].slug));
  });

  test("the pictures stand up as you scroll to them, and stay still with less motion", async ({ page }) => {
    await page.goto("/projects");
    const band = page.locator(".band-satscope");
    const t = () => band.evaluate((el) => getComputedStyle(el).getPropertyValue("--t"));
    await expect.poll(async () => Number(await t())).toBe(1);
    await band.locator(".set").evaluate((el) => el.scrollIntoView({ block: "center", behavior: "instant" }));
    await expect.poll(async () => Number(await t())).toBeLessThan(0.02);
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/projects");
    await page.waitForTimeout(3500);
    await expect(page.locator(".row-name")).toHaveText("Barabar");
    for (const scene of await page.locator("[data-scene]").all())
      expect(await scene.evaluate((el) => Number(getComputedStyle(el).getPropertyValue("--t")))).toBe(0);
  });

  test("open source leads with the merged work and keeps what is in review apart", async ({ page }) => {
    await page.goto("/open-source");
    const section = page.locator("main");
    await expect(section.getByRole("heading", { level: 1 })).toHaveText("My work is in Material UI and Ant Design");
    await expect(section.locator(".show-lead")).toContainText("8 of my pull requests are merged across 5 open source projects");
    const cards = section.locator("article");
    await expect(cards).toHaveCount(5);
    for (const card of await cards.all()) await expect(card.locator(".oss-merged")).toContainText(/merged/i);
    await expect(cards.first().getByRole("link", { name: /Pull request #49965/ })).toHaveAttribute(
      "href",
      "https://github.com/mui/material-ui/pull/49965",
    );
    // Every merged pull request has its own link.
    for (const n of [49965, 60043, 60285, 5782, 777, 783, 784, 5785]) {
      await expect(section.locator(`article a[href$="/pull/${n}"]`)).toHaveCount(1);
    }
    // Work in review is only ever in the list that says it isn't merged.
    const waiting = section.locator(".oss-wait");
    await expect(waiting).toContainText("These are not merged yet");
    await expect(waiting.locator("li b")).toHaveText(["Tailwind CSS", "Better Auth", "tailwind-merge", "launder"]);
    for (const name of ["Tailwind CSS", "Better Auth"]) await expect(cards.filter({ hasText: name })).toHaveCount(0);
  });

  test("the large open source fixes show the bug, then put the fix on by themselves", async ({ page }) => {
    await page.goto("/open-source");
    const panels = await page.locator(".oss .show-panel").all();
    // Both first: on a wide screen they are side by side, so they start together.
    for (const panel of panels) await expect(panel).toHaveAttribute("data-fixed", "false");
    for (const panel of panels) {
      await panel.locator(".oss-see").scrollIntoViewIfNeeded();
      await expect(panel).toHaveAttribute("data-fixed", "true");
    }
  });

  test("before and after can be switched by hand, and then stay put", async ({ page }) => {
    await page.goto("/open-source");
    const flip = page.getByRole("group", { name: "Material UI, before and after my fix" });
    await flip.getByRole("button", { name: "Before" }).press("Enter");
    await expect(page.getByRole("img", { name: /Ten empty boxes/ })).toBeVisible();
    // The visitor has taken over, so the fix doesn't go back on by itself.
    await page.waitForTimeout(1800);
    await expect(flip.getByRole("button", { name: "Before" })).toHaveAttribute("aria-pressed", "true");
    await flip.getByRole("button", { name: "After" }).press("Enter");
    await expect(page.getByRole("img", { name: /Ten bars of blue/ })).toBeVisible();

    const ant = page.locator(".oss .show-panel", { hasText: "Ant Design" });
    await ant.getByRole("button", { name: "Before" }).click();
    await expect(ant.getByText("The steps of the tour")).toBeHidden();
    await ant.getByRole("button", { name: "After" }).click();
    await expect(ant.getByText("The steps of the tour")).toBeVisible();
  });

  test("open source fits a small phone and shows everything at once with less motion", async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.setViewportSize({ width: 320, height: 800 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/open-source");
    for (const panel of await page.locator(".oss .show-panel").all()) await expect(panel).toHaveAttribute("data-fixed", "true");
    for (const part of await page.locator(".oss [data-watch]").all()) await expect(part).toHaveCSS("opacity", "1");
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
    expect(errors).toEqual([]);
  });

  test("does not scroll sideways at any common width", async ({ page }) => {
    test.slow();
    for (const path of everyPath) {
      await page.goto(path);
      // Phones, both ways round a tablet, and each side of the point where the menu button appears.
      for (const width of [320, 390, 600, 768, 860, 861, 1024, 1366]) {
        await page.setViewportSize({ width, height: 860 });
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
        expect(overflow, `${path} at ${width}px`).toBeLessThanOrEqual(0);
      }
    }
  });

  for (const scheme of ["dark", "light"] as const) {
    for (const path of kinds) {
      test(`${path} passes axe in ${scheme} mode`, async ({ page, isMobile }) => {
        test.slow();
        await page.emulateMedia({ colorScheme: scheme, reducedMotion: "reduce" });
        await page.goto(path);
        if (path === "/experience") await page.getByText("Show the SHA-256 hashes").click();
        if (isMobile) await page.getByRole("button", { name: "Menu" }).click();
        const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze();
        expect(results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(", ")}`)).toEqual([]);
      });
    }
  }
});

test.describe("command palette", () => {
  test.skip(({ isMobile }) => isMobile, "keyboard shortcut is a desktop feature");

  test("opens with Ctrl+K, filters and jumps to a part of another page", async ({ page }) => {
    await page.goto("/");
    await page.keyboard.press("Control+k");
    const box = page.getByRole("combobox", { name: "Search pages, projects and links" });
    await expect(box).toBeFocused();
    await box.fill("client work");
    await expect(page.getByRole("option").first()).toContainText("Client work");
    await expect(page.getByRole("option").first()).toHaveAttribute("aria-selected", "true");
    await page.keyboard.press("Enter");
    await expect(page.locator("dialog.palette")).not.toBeVisible();
    await expect(page).toHaveURL(/\/experience#clients$/);
    // Focus moves with the jump, so the next Tab continues from that section.
    await expect(page.locator("#clients")).toBeFocused();
    await page.keyboard.press("Tab");
    expect(await page.evaluate(() => document.activeElement?.closest("section")?.id)).toBe("clients");
  });

  test("keeps the selected result in view with the arrow keys", async ({ page }) => {
    await page.goto("/");
    await page.keyboard.press("Control+k");
    const selected = page.locator(".palette [aria-selected=true]");
    const visible = () =>
      selected.evaluate((o) => {
        const a = o.getBoundingClientRect();
        const list = o.parentElement!.getBoundingClientRect();
        return a.top >= list.top - 1 && a.bottom <= list.bottom + 1;
      });
    for (let i = 0; i < 25; i++) await page.keyboard.press("ArrowDown");
    expect(await visible()).toBe(true);
    for (let i = 0; i < 26; i++) await page.keyboard.press("ArrowUp");
    // Up from the first result goes round to the last.
    await expect(selected).toHaveText(/Match my device/);
    expect(await visible()).toBe(true);
  });

  test("finds the skyline by what it shows", async ({ page }) => {
    await page.goto("/");
    await page.keyboard.press("Control+k");
    await page.getByRole("combobox").fill("github skyline");
    await expect(page.getByRole("option")).toHaveCount(1);
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/\/open-source#skyline$/);
    await expect(page.locator("#skyline")).toBeInViewport();
  });

  test("opens from the header button and closes with Escape", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: /Jump to/ }).click();
    await expect(page.locator("dialog.palette")).toBeVisible();
    await page.getByRole("combobox").fill("zzzz");
    await expect(page.getByText("Nothing matches")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.locator("dialog.palette")).not.toBeVisible();
  });

  test("switches theme", async ({ page }) => {
    await page.goto("/");
    await page.keyboard.press("Control+k");
    await page.getByRole("combobox").fill("light theme");
    await page.keyboard.press("Enter");
    await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
    await page.reload();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  });
});

test("theme button cycles light, dark, device", async ({ page }) => {
  await page.goto("/");
  const btn = page.getByRole("button", { name: /Change theme/ });
  await btn.click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await btn.click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await btn.click();
  await expect(page.locator("html")).not.toHaveAttribute("data-theme", /.+/);
});

test("the browser bar takes the colour of the chosen theme", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("/");
  const colours = () =>
    page.locator('meta[name="theme-color"]').evaluateAll((m) => [...new Set(m.map((x) => x.getAttribute("content")))]);
  await page.getByRole("button", { name: /Change theme/ }).click();
  expect(await colours()).toEqual(["#edf1f6"]);
  await page.reload();
  await expect.poll(colours).toEqual(["#edf1f6"]);
  await page.getByRole("button", { name: /Change theme/ }).click();
  expect(await colours()).toEqual(["#0a1a2f"]);
  await page.getByRole("button", { name: /Change theme/ }).click();
  expect((await colours()).sort()).toEqual(["#0a1a2f", "#edf1f6"]);
});

test("unknown pages show the 404 with working ways back", async ({ page }) => {
  const res = await page.goto("/nope");
  expect(res?.status()).toBe(404);
  await expect(page).toHaveTitle("Page not found | Muhammad Shehryar Tariq");
  await expect(page.getByRole("heading", { name: "Page not found" })).toBeVisible();
  // Only "noindex": no leftover "index, follow" from the home page, and no canonical.
  const robots = await page.locator('meta[name="robots"]').evaluateAll((m) => m.map((x) => x.getAttribute("content")));
  expect(robots.length).toBeGreaterThan(0);
  expect(robots.every((r) => r?.includes("noindex"))).toBe(true);
  await expect(page.locator('link[rel="canonical"]')).toHaveCount(0);
  // The menu and the search still work from here.
  const hrefs = await page.locator("header a").evaluateAll((as) => as.map((a) => a.getAttribute("href")));
  expect(hrefs).toEqual(["/", ...pages.map((p) => p.path)]);
  await expect(page.getByRole("button", { name: /Jump to/ })).toBeVisible();
  await page.getByRole("link", { name: "See my projects" }).click();
  await expect(page).toHaveURL(/\/projects$/);
  await expect(page).toHaveTitle("Projects | Muhammad Shehryar Tariq");
  await page.goto("/nope");
  await page.getByRole("link", { name: "Go to the home page" }).click();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Muhammad Shehryar Tariq");
});

test("copying the email says so, and falls back when the clipboard is blocked", async ({ page, context, browserName }) => {
  test.skip(browserName !== "chromium", "clipboard permissions are Chromium-only in Playwright");
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/contact");
  await page.getByRole("button", { name: "Copy email" }).click();
  await expect(page.getByRole("button", { name: "Copied" })).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe("shahryartariq57@gmail.com");

  await page.reload();
  await page.evaluate(() => {
    navigator.clipboard.writeText = () => Promise.reject(new Error("blocked"));
  });
  await page.getByRole("button", { name: "Copy email" }).click();
  await expect(page.getByRole("button", { name: /Address selected/ })).toBeVisible();
  expect(await page.evaluate(() => window.getSelection()?.toString())).toBe("shahryartariq57@gmail.com");
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("shows every page's content, an open menu and no dead controls", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Muhammad Shehryar Tariq");
    await expect(page.getByRole("navigation", { name: "Pages", exact: true }).getByRole("link")).toHaveCount(pages.length);
    await expect(page.getByRole("navigation", { name: "Pages", exact: true }).getByRole("link", { name: "Contact" })).toBeVisible();
    for (const dead of [".search-btn", ".menu-btn", ".home-stage"]) await expect(page.locator(dead)).toBeHidden();
    for (const part of await page.locator("[data-watch]").all()) await expect(part).toHaveCSS("opacity", "1");
    // The other projects are a plain grid, each with its name.
    const cards = page.locator(".deck").getByRole("link");
    for (const card of await cards.all()) await expect(card).toHaveCSS("opacity", "1");
    expect((await cards.last().locator(".deck-name").boundingBox())!.width).toBeGreaterThan(100);
    await expect(page.locator(".deck-foot")).toBeHidden();
    await expect(page.locator(".closing-words")).toHaveCSS("opacity", "1");

    await page.goto("/experience");
    await expect(page.locator(".job:visible")).toHaveCount(5);
    await expect(page.getByRole("button", { name: "Check it in your browser" })).toBeHidden();

    await page.goto("/contact");
    await expect(page.locator(".contact-form")).toBeHidden();
    await expect(page.getByRole("button", { name: "Copy email" })).toBeHidden();
    await expect(page.getByRole("link", { name: "shahryartariq57@gmail.com" })).toBeVisible();

    await page.goto("/projects");
    await expect(page.locator(".row-stage a:visible")).toHaveCount(projects.length);
    for (const dead of [".row-areas", ".row-arrows"]) await expect(page.locator(dead)).toBeHidden();
    for (const scene of await page.locator("[data-scene]").all())
      expect(await scene.evaluate((el) => Number(getComputedStyle(el).getPropertyValue("--t")))).toBe(0);

    await page.goto("/projects/barabar");
    await expect(page.locator(".split-seg")).toBeHidden();
    await expect(page.locator(".split-bars")).toContainText("Rs 1,955");
    for (const part of await page.locator("[data-watch]").all()) await expect(part).toHaveCSS("opacity", "1");

    // The open source fixes are shown as they are now, without the switch that needs scripts.
    await page.goto("/open-source");
    await expect(page.locator(".heatmap")).toBeVisible();
    await expect(page.getByText("The steps of the tour")).toBeVisible();
    await expect(page.locator(".oss-flip:visible")).toHaveCount(0);
  });
});

test("prints with dark text, every job and no interactive leftovers", async ({ page }) => {
  await page.emulateMedia({ media: "print", colorScheme: "dark" });
  await page.goto("/");
  const ink = await page.evaluate(() => getComputedStyle(document.body).color);
  expect(ink).toBe("rgb(10, 26, 47)");
  await expect(page.locator("header.top")).toBeHidden();
  await expect(page.locator(".home-stage")).toBeHidden();
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  expect(await page.evaluate(() => getComputedStyle(document.querySelector("h1")!).color)).toBe("rgb(10, 26, 47)");

  await page.goto("/experience");
  await expect(page.locator(".job:visible")).toHaveCount(5);
  await expect(page.locator(".seal")).toBeHidden();

  // Paper shows the open source fixes as they are now, even if they haven't played yet.
  await page.goto("/open-source");
  await expect(page.locator(".oss article:visible")).toHaveCount(5);
  await expect(page.locator(".oss .show-panel").first()).toHaveAttribute("data-fixed", "false");
  await expect(page.getByText("The steps of the tour")).toBeVisible();
  await expect(page.locator(".oss-flip:visible")).toHaveCount(0);

  await page.goto("/contact");
  await expect(page.locator(".contact-form")).toBeHidden();

  // The projects page prints each project once, with one picture on white.
  await page.goto("/projects");
  await expect(page.locator(".row")).toBeHidden();
  await expect(page.locator("main img:visible")).toHaveCount(projects.length);
  await expect(page.locator(".band").first()).toHaveCSS("background-color", "rgb(255, 255, 255)");
  await expect(page.locator(".set-screen").first()).toHaveCSS("transform", "none");

  // White paper gets the light screens, and every part of the page.
  await page.goto("/projects/barabar");
  await expect(page.locator(".project-hero > .screen .only-light")).toBeVisible();
  await expect(page.locator(".project-hero > .screen .only-dark")).toBeHidden();
  for (const part of await page.locator(".project-part").all()) await expect(part).toHaveCSS("opacity", "1");
});

test("serves SEO files and security headers", async ({ request }) => {
  const home = await request.get("/");
  const csp = home.headers()["content-security-policy"];
  expect(csp).toContain("frame-ancestors 'none'");
  expect(csp).toContain("upgrade-insecure-requests");
  expect(csp).toContain("worker-src 'self';");
  // No analytics ID in tests, so no third-party host may appear anywhere in the policy.
  expect(csp).not.toMatch(/https?:\/\//);
  expect(home.headers()["x-content-type-options"]).toBe("nosniff");
  expect(home.headers()["cross-origin-opener-policy"]).toBe("same-origin");
  expect(home.headers()["strict-transport-security"]).toContain("max-age=63072000");
  expect(home.headers()["permissions-policy"]).not.toContain("interest-cohort");
  expect(home.headers()["x-powered-by"]).toBeUndefined();
  const status = await request.get("/api/status");
  expect(Object.keys(await status.json())).toHaveLength(14);
  expect(status.headers()["cache-control"]).toMatch(/s-maxage=\d+$/);
  const sec = await request.get("/.well-known/security.txt");
  expect(sec.ok()).toBe(true);
  const secText = await sec.text();
  expect(secText).toContain("Contact: mailto:shahryartariq57@gmail.com");
  const expires = new Date(secText.match(/^Expires: (.+)$/m)![1]).getTime();
  expect(expires).toBeGreaterThan(Date.now());
  expect(expires).toBeLessThan(Date.now() + 366 * 86_400_000);
  expect((await request.get("/favicon.ico")).headers()["content-type"]).toMatch(/icon/);
  const html = await home.text();
  expect(html).toContain('"@type":"Person"');
  expect(html).toContain('"@type":"ProfilePage"');
  expect(html).toContain('<meta name="robots" content="index, follow"');
  expect(html).toMatch(/<meta name="description" content="[^"]*AI, blockchain and security[^"]*14 live projects\."/);
  const description = html.match(/<meta name="description" content="([^"]*)"/)![1];
  expect(description.length).toBeLessThanOrEqual(160);
  // Structured data: a stable modified date, and the script can't be closed from inside.
  const ld = html.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)![1];
  expect(ld).not.toContain("<");
  const graph = JSON.parse(ld)["@graph"];
  expect(graph[0].dateModified).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  expect(graph[1].knowsAbout).toEqual(expect.arrayContaining(["Artificial intelligence", "Blockchain", "Cyber security"]));
  // Jobs, studies and client work are in the HTML, before any script runs.
  const experience = await (await request.get("/experience")).text();
  expect(experience).toContain("University of Sargodha");
  expect(experience).toContain("LC Management");
  const llms = await (await request.get("/llms.txt")).text();
  expect(llms).toContain("# Muhammad Shehryar Tariq");
  expect(llms).toContain("VisionTech, Full Stack Developer (Feb 2026 to now)");
  expect((await request.get("/manifest.webmanifest")).ok()).toBe(true);
  expect((await request.get("/apple-icon")).headers()["content-type"]).toBe("image/png");
  expect((await request.get("/twitter-image")).headers()["content-type"]).toBe("image/png");
  expect(html).toContain('<link rel="canonical" href="https://shehryartariq.me"');
  expect((await request.get("/robots.txt")).ok()).toBe(true);
  const sitemap = await (await request.get("/sitemap.xml")).text();
  for (const path of everyPath.slice(1)) {
    expect(sitemap).toContain(`<loc>https://shehryartariq.me${path}</loc>`);
    expect(llms).toContain(`https://shehryartariq.me${path}`);
  }
  expect(sitemap.match(/<loc>/g)).toHaveLength(everyPath.length);
  // Every page has a picture of its own for link previews.
  for (const path of everyPath) {
    const own = await (await request.get(path)).text();
    for (const tag of ["og:image", "twitter:image"]) {
      const src = own.match(new RegExp(`<meta (?:property|name)="${tag}" content="([^"]*)"`))?.[1];
      expect(src, `${path} ${tag}`).toContain(`https://shehryartariq.me${path === "/" ? "" : path}/`);
      const image = await request.get(new URL(src!).pathname);
      expect(image.headers()["content-type"], src).toBe("image/png");
    }
  }
  // Structured data on a project's page: the app, and where the page sits.
  const barabar = await (await request.get("/projects/barabar")).text();
  expect(barabar).toContain('"@type":"BreadcrumbList"');
  expect(barabar).toContain('"@type":"SoftwareApplication"');
});
