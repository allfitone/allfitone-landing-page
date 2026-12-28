import { createHash } from "node:crypto";

import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

import { waitlistOpen } from "@/lib/waitlist";

import { crowdedTitles, escapedElements, LAYOUT_WIDTHS } from "./landing-measures";

const waitlistClosed = "The waitlist is closed (waitlistOpen in src/lib/waitlist.ts).";

test("redirects the root to Spanish and switches language through the URL", async ({ page, request }) => {
  const root = await request.get("/", { maxRedirects: 0 });
  expect(root.status()).toBe(307);
  expect(root.headers().location).toMatch(/\/es$/);

  await page.goto("/");
  await expect(page).toHaveURL(/\/es$/);
  await expect(page.locator("html")).toHaveAttribute("lang", "es");
  await expect(page.getByRole("link", { name: "Conoce Allfit Space" })).toBeVisible();

  const English = page.getByRole("button", { name: "English" }).first();
  await English.click();

  await expect(page).toHaveURL(/\/en$/);
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(page.getByRole("button", { name: "English" }).first()).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByRole("link", { name: "Explore Allfit Space" })).toBeVisible();

  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("lang", "en");

  await page.getByRole("button", { name: "Español" }).first().click();
  await expect(page).toHaveURL(/\/es$/);
  await expect(page.locator("html")).toHaveAttribute("lang", "es");
});

test("answers unknown languages and paths with a 404", async ({ request }) => {
  for (const path of ["/fr", "/es/missing", "/missing/page"]) {
    expect((await request.get(path)).status(), path).toBe(404);
  }
});

test("links each product to its own landing in the page language, in a new tab", async ({ page }) => {
  for (const [language, newTab, links] of [
    // The hero links each product from its own column, and again from the product's section.
    ["es", "(se abre en una pestaña nueva)", [
      [".product-columns", "Conoce Allfit Space", "space"],
      [".product-columns", "Conoce Allfit Studio", "studio"],
      ["#allfit-space", "Más sobre Allfit Space", "space"],
      ["#allfit-studio", "Más sobre Allfit Studio", "studio"],
    ]],
    ["en", "(opens in a new tab)", [
      [".product-columns", "Explore Allfit Space", "space"],
      [".product-columns", "Explore Allfit Studio", "studio"],
      ["#allfit-space", "More about Allfit Space", "space"],
      ["#allfit-studio", "More about Allfit Studio", "studio"],
    ]],
  ] as const) {
    await page.goto(`/${language}`);
    for (const [section, name, product] of links) {
      const link = page.locator(section).getByRole("link", { name });
      await expect(link).toHaveAttribute("href", `https://${product}.allfit.one/${language}`);
      await expect(link).toHaveAttribute("target", "_blank");
      await expect(link).toHaveAttribute("rel", "noopener noreferrer");
      await expect(link).toHaveAccessibleName(`${name} ${newTab}`);
    }
    // The product sections lead to their landing, not to email.
    for (const section of ["#allfit-space", "#allfit-studio"]) {
      await expect(page.locator(section).locator("a[href^='mailto:']")).toHaveCount(0);
    }
  }
});

test("the announcement and the mobile menu open the Allfit Space waitlist in a new tab, not email", async ({ page }) => {
  test.skip(!waitlistOpen, waitlistClosed);
  await page.goto("/es");
  const barAction = page.locator(".announcement").getByRole("link", { name: "Únete a la lista (se abre en una pestaña nueva)", exact: true });
  await expect(barAction).toHaveAttribute("href", "https://space.allfit.one/es/waitlist");
  await expect(barAction).toHaveAttribute("target", "_blank");
  await expect(barAction).toHaveAttribute("rel", "noopener noreferrer");
  // The navbar under it carries no waitlist action of its own, and the hero has one action.
  await expect(page.getByRole("navigation", { name: "Navegación principal" }).locator("a[href*='/waitlist']")).toHaveCount(0);
  await expect(page.locator(".hero-actions").getByRole("link")).toHaveCount(1);

  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto("/es");
  await page.getByRole("button", { name: "Abrir menú" }).click();
  const dialog = page.getByRole("dialog", { name: "Navegación principal" });
  await expect(dialog.locator("a[href^='mailto:']")).toHaveCount(0);
  const menuAction = dialog.getByRole("link", { name: /Únete a la lista de Allfit Space/ });
  await expect(menuAction).toHaveAttribute("href", "https://space.allfit.one/es/waitlist");
  await expect(menuAction).toHaveAttribute("target", "_blank");
});

test("the announcement stays with the reader and closes until the page loads again", async ({ page }) => {
  test.skip(!waitlistOpen, waitlistClosed);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/es");
  const bar = page.locator(".announcement");
  const navbar = page.getByRole("navigation", { name: "Navegación principal" });
  await expect(bar).toContainText("Las primeras 100 personas que confirmen su correo serán Founding Members de Allfit Space.");

  // Down the page the bar is still at the screen's edge, and the navbar floats 16px under it.
  await page.evaluate(() => window.scrollTo({ top: 2400, behavior: "instant" }));
  const stuck = await bar.boundingBox();
  if (!stuck) throw new Error("the announcement is not on screen");
  expect(stuck.y).toBe(0);
  await expect.poll(async () => (await navbar.boundingBox())?.y).toBe(stuck.height + 16);

  // Closed, it leaves the navbar alone at the top and hands it the keyboard.
  await bar.getByRole("button", { name: "Cerrar anuncio" }).click();
  await expect(bar).toHaveCount(0);
  await expect.poll(async () => (await navbar.boundingBox())?.y).toBe(16);
  await expect(navbar.getByRole("link", { name: "Allfit One, inicio" })).toBeFocused();

  // Nothing is stored in the browser: it is back when the page loads again.
  await page.reload();
  await expect(bar).toBeVisible();
});

test("the homepage closes with the offer and the way to the Allfit Space waitlist, with no form", async ({ page }) => {
  test.skip(!waitlistOpen, waitlistClosed);
  for (const [language, offer, action] of [
    ["es", "Las primeras 100 personas que confirmen su correo serán sus Founding Members.", /Únete a la lista de Allfit Space/],
    ["en", "The first 100 people to confirm their email become its Founding Members.", /Join the Allfit Space waitlist/],
  ] as const) {
    await page.goto(`/${language}`);
    const waitlist = page.locator("#waitlist");
    await expect(waitlist).toContainText(offer);
    await expect(page.locator("form")).toHaveCount(0);
    // The form and the offer's terms live on space.allfit.one.
    const link = waitlist.getByRole("link", { name: action });
    await expect(link).toHaveAttribute("href", `https://space.allfit.one/${language}/waitlist`);
    await expect(link).toHaveAttribute("target", "_blank");
    await expect(link).toHaveAttribute("rel", "noopener noreferrer");
  }
});

test("mobile Sheet traps focus, closes predictably and restores the trigger", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto("/");

  const trigger = page.getByRole("button", { name: "Abrir menú" });
  await trigger.click();

  const dialog = page.getByRole("dialog", { name: "Navegación principal" });
  await expect(dialog).toBeVisible();
  await expect(page.getByRole("button", { name: "Cerrar menú" })).toBeFocused();

  await page.keyboard.press("Shift+Tab");
  await expect.poll(() => page.evaluate(() => document.querySelector('[role="dialog"]')?.contains(document.activeElement) ?? false)).toBe(true);

  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(trigger).toBeFocused();

  await trigger.click();
  await dialog.getByRole("link", { name: /Allfit Studio/ }).click();
  await expect(dialog).toBeHidden();
  await expect(page).toHaveURL(/#allfit-studio$/);
  await expect(trigger).toBeFocused();
});

test("keeps controls reachable and the 320 px canvas free of horizontal overflow", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto("/");

  const interactiveElements = page.locator("button:visible, a:visible");
  const count = await interactiveElements.count();
  for (let index = 0; index < count; index += 1) {
    const box = await interactiveElements.nth(index).boundingBox();
    if (box) {
      expect(box.height, `interactive element ${index} should be at least 44 px tall`).toBeGreaterThanOrEqual(44);
    }
  }

  const viewportHasNoOverflow = await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth);
  expect(viewportHasNoOverflow).toBe(true);

  await page.keyboard.press("Tab");
  const focusStyle = await page.evaluate(() => {
    const element = document.activeElement;
    return element instanceof HTMLElement ? getComputedStyle(element).boxShadow : "none";
  });
  expect(focusStyle).not.toBe("none");
});

test("the hero action opens the Allfit Space waitlist in the page language, in a new tab", async ({ page, request }) => {
  test.skip(!waitlistOpen, waitlistClosed);
  for (const [language, action, newTab] of [
    ["es", "Únete a la lista de Allfit Space", "(se abre en una pestaña nueva)"],
    ["en", "Join the Allfit Space waitlist", "(opens in a new tab)"],
  ] as const) {
    await page.goto(`/${language}`);
    const link = page.locator(".hero-actions").getByRole("link", { name: `${action} ${newTab}` });
    await expect(link).toHaveAttribute("href", `https://space.allfit.one/${language}/waitlist`);
    await expect(link).toHaveAttribute("target", "_blank");
    await expect(link).toHaveAttribute("rel", "noopener noreferrer");
  }
  // This site no longer has a waitlist page of its own.
  const former = await request.get("/es/waitlist");
  expect(await former.text()).toContain('<meta name="robots" content="noindex"/>');
});

/** Puts the top of the Allfit Studio window at a share of the viewport height, with no smooth scrolling. */
async function placeStudioWindow(page: import("@playwright/test").Page, share: number) {
  await page.locator(".studio-window-frame").evaluate((frame, at) => {
    const top = frame.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: top - window.innerHeight * at, behavior: "instant" });
  }, share);
}

/** How far up the page inside the Allfit Studio window has moved, in px. */
function studioPageOffset(page: import("@playwright/test").Page, screen: "desktop" | "mobile") {
  return page
    .locator(`.studio-window[data-screen='${screen}'] .studio-window-page > div`)
    .evaluate((element) => Math.abs(new DOMMatrixReadOnly(getComputedStyle(element).transform).m42));
}

for (const [screen, viewport] of [
  ["desktop", { width: 1440, height: 900 }],
  ["mobile", { width: 390, height: 844 }],
] as const) {
  test(`the Allfit Studio window reads its page down as it crosses the viewport, both ways (${screen})`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.goto("/es");
    const shown = page.locator(`.studio-window[data-screen='${screen}']`);
    const hidden = page.locator(`.studio-window[data-screen='${screen === "desktop" ? "mobile" : "desktop"}']`);

    // One real capture of the app per layout, described for who cannot see it.
    await expect(shown).toBeVisible();
    await expect(hidden).toBeHidden();
    await expect(shown.getByRole("img")).toHaveAttribute("alt", /Allfit Studio, pantalla Inicio/);

    // Below the fold the page is at its top.
    await placeStudioWindow(page, 0.9);
    await expect.poll(() => studioPageOffset(page, screen)).toBeLessThan(1);

    // Crossing the viewport reads it down, and never past the end of the capture.
    await placeStudioWindow(page, 0.3);
    await expect.poll(() => studioPageOffset(page, screen)).toBeGreaterThan(80);
    await placeStudioWindow(page, -0.6);
    await expect.poll(() => studioPageOffset(page, screen)).toBeGreaterThan(300);
    const box = await shown.locator(".studio-window-page").evaluate((clip) => {
      const moved = clip.firstElementChild!.getBoundingClientRect();
      return { clipBottom: clip.getBoundingClientRect().bottom, pageBottom: moved.bottom };
    });
    expect(box.pageBottom).toBeGreaterThanOrEqual(box.clipBottom - 1);

    // Scrolling back reads it up again.
    await placeStudioWindow(page, 0.9);
    await expect.poll(() => studioPageOffset(page, screen)).toBeLessThan(1);
  });
}

test("the hero's links show a visible keyboard focus ring", async ({ page }) => {
  await page.goto("/es");

  // The hero's action (there while the waitlist is open) renders through buttonVariants();
  // each product column's link is plain text. Both take the same ring.
  const actions = [
    ...(waitlistOpen ? [page.locator(".hero-actions").getByRole("link", { name: /Únete a la lista de Allfit Space/ })] : []),
    page.locator(".product-columns").getByRole("link", { name: "Conoce Allfit Space" }),
    page.locator(".product-columns").getByRole("link", { name: "Conoce Allfit Studio" }),
  ];
  // The ring's outer color is the brand-light token, resolved the way the browser reports it.
  const ringColor = await page.evaluate(() => {
    const probe = document.createElement("span");
    probe.style.color = "var(--afo-color-brand-light)";
    document.body.append(probe);
    const color = getComputedStyle(probe).color;
    probe.remove();
    return color;
  });

  for (const action of actions) {
    const resting = await action.evaluate((element) => getComputedStyle(element).boxShadow);
    expect(resting).not.toContain(`${ringColor} 0px 0px 0px 4px`);
    await action.focus();
    await expect(action).toBeFocused();
    // box-shadow transitions, so wait for the settled ring rather than a mid-transition frame.
    await expect
      .poll(() => action.evaluate((element) => getComputedStyle(element).boxShadow))
      .toContain(`${ringColor} 0px 0px 0px 4px`);
  }
});

test("honors reduced motion and forced colors", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce", forcedColors: "active" });
  await page.goto("/");

  const duration = await page.locator(".nav-link").first().evaluate((element) => getComputedStyle(element).transitionDuration);
  expect(["0s", "0.00001s", "1e-05s"]).toContain(duration);
  await expect(page.locator("h1")).toBeVisible();
});

test("editorial sections render without eyebrow markers", async ({ page }) => {
  await page.goto("/");

  await expect(page.locator(".section-marker")).toHaveCount(0);
});

test("every section action receives the pointer, with nothing painted over it", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const viewport of [{ width: 1440, height: 900 }, { width: 390, height: 844 }]) {
    await page.setViewportSize(viewport);
    await page.goto("/es");

    const covered = await page.locator("section[id]").evaluateAll((sections) =>
      sections.flatMap((section) =>
        [...section.querySelectorAll<HTMLElement>("a, button")]
          .filter((element) => element.getClientRects().length > 0 && getComputedStyle(element).visibility !== "hidden")
          .flatMap((element) => {
            element.scrollIntoView({ block: "center", behavior: "instant" });
            const box = element.getBoundingClientRect();
            const hit = document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2);
            return hit && (hit === element || element.contains(hit))
              ? []
              : [`${section.id}: «${element.textContent?.trim()}» is under ${hit?.tagName.toLowerCase()}.${hit?.getAttribute("class") ?? ""}`];
          }),
      ),
    );
    expect(covered, `${viewport.width}px`).toEqual([]);
  }
});

test("sections carry no sequence numbers or ghost marks", async ({ page }) => {
  await page.goto("/es");

  // No "01 / 02 / 03" on lists whose order carries no information.
  const indexes = await page.locator("section[id]").evaluateAll((sections) =>
    sections.flatMap((section) =>
      [...section.querySelectorAll("*")]
        .filter((element) => element.children.length === 0 && /^0\d$/.test(element.textContent?.trim() ?? ""))
        .map((element) => `${section.id}: ${element.textContent?.trim()}`),
    ),
  );
  expect(indexes).toEqual([]);

  // No large decorative outline sitting behind a section's content. The product captures
  // place their moving parts the same way, and those are the content, not a mark behind it.
  const ghosts = await page.locator("section[id]:not(#home)").evaluateAll((sections) =>
    sections.flatMap((section) =>
      [...section.querySelectorAll<HTMLElement | SVGElement>("[aria-hidden='true']")]
        .filter((element) => !element.closest(".space-phone, .studio-window"))
        .filter((element) => getComputedStyle(element).position === "absolute" && element.getBoundingClientRect().width > 300)
        .map(() => section.id),
    ),
  );
  expect(ghosts).toEqual([]);
});

test("the homepage states what the products do, without hedging labels", async ({ page }) => {
  // The owner removed these in November 2026: they read as unfinished and cost credibility.
  const hedges = {
    es: /(próximamente|tesis de producto|todavía no|aún no|más adelante|visión de producto|en desarrollo)/i,
    en: /(coming soon|product thesis|not yet|later|product vision|in development)/i,
  } as const;
  for (const language of ["es", "en"] as const) {
    await page.goto(`/${language}`);
    const text = await page.locator("main").innerText();
    expect(text.match(hedges[language])?.[0] ?? null, language).toBeNull();
  }
});

test("has a logical heading structure and no serious axe violations", async ({ page }) => {
  await page.goto("/");

  await expect(page.locator("h1")).toHaveCount(1);
  const levels = await page.locator("h1, h2, h3, h4, h5, h6").evaluateAll((headings) => headings.map((heading) => Number(heading.tagName.slice(1))));
  for (let index = 1; index < levels.length; index += 1) {
    expect(levels[index] - levels[index - 1]).toBeLessThanOrEqual(1);
  }

  // The hero fades in on load; axe would measure its action's colors mid-fade and report
  // contrast the settled page does not have. Let every finite animation finish first.
  await page.evaluate(() =>
    Promise.all(
      document
        .getAnimations()
        .filter((animation) => animation.effect?.getComputedTiming().endTime !== Infinity)
        .map((animation) => animation.finished),
    ),
  );
  const results = await new AxeBuilder({ page }).analyze();
  const seriousViolations = results.violations.filter(({ impact }) => impact === "serious" || impact === "critical");
  expect(seriousViolations).toEqual([]);
});

test("describes each product with the identity and URL of its own landing", async ({ request }) => {
  for (const language of ["es", "en"] as const) {
    const html = await (await request.get(`/${language}`)).text();
    const graph = [...html.matchAll(/<script[^>]*application\/ld\+json[^>]*>([\s\S]*?)<\/script>/g)].flatMap(
      ([, json]) => JSON.parse(json)["@graph"] ?? [],
    ) as Array<Record<string, unknown>>;
    const entity = (id: string) => graph.find((node) => node["@id"] === id);

    // Same @id as each product's landing, so search engines merge both descriptions into one product.
    expect(entity("https://space.allfit.one/#app")).toMatchObject({
      "@type": "MobileApplication",
      name: "Allfit Space",
      url: `https://space.allfit.one/${language}`,
    });
    const studio = entity("https://studio.allfit.one/#app");
    expect(studio).toMatchObject({
      "@type": "WebApplication",
      name: "Allfit Studio",
      url: `https://studio.allfit.one/${language}`,
    });
    // The page lists the schedule under "later", so the structured data must not sell it as current.
    expect(String(studio?.description)).not.toMatch(/agenda|schedule/i);
    expect(graph.filter((node) => /^Allfit (Space|Studio)$/.test(String(node.name))).map((node) => node.url)).not.toContainEqual(
      expect.stringContaining("www.allfit.one"),
    );
  }
});

test("previews each language with its own image, named by its content", async ({ request }) => {
  for (const language of ["es", "en"]) {
    const html = await (await request.get(`/${language}`)).text();
    const address = /<meta property="og:image" content="([^"]+)"/.exec(html)?.[1] ?? "";
    expect(address).toContain(`https://www.allfit.one/social/allfit-one-share-${language}.`);

    const image = await request.get(new URL(address).pathname);
    expect(image.status()).toBe(200);
    expect(image.headers()["content-type"]).toBe("image/png");
    // Apps keep a preview by its image's address: a changed picture must take a new name.
    const hash = createHash("sha256").update(await image.body()).digest("hex").slice(0, 8);
    expect(address.endsWith(`.${hash}.png`)).toBe(true);
  }
});

test("publishes Studio metadata and keeps the legacy anchor compatible", async ({ page, request }) => {
  const response = await request.get("/es");
  const html = await response.text();

  expect(html).toContain('<link rel="canonical" href="https://www.allfit.one/es"/>');
  expect(html).toContain('<link rel="alternate" hrefLang="en" href="https://www.allfit.one/en"/>');
  expect(html).toContain('<link rel="alternate" hrefLang="x-default" href="https://www.allfit.one"/>');
  expect(html).toContain('<meta property="og:image" content="https://www.allfit.one/social/allfit-one-share-es.');
  expect(html).toContain("Allfit Studio");
  expect(html).not.toContain("Allfit OS");

  const robots = await (await request.get("/robots.txt")).text();
  expect(robots).toContain("Sitemap: https://www.allfit.one/sitemap.xml");
  expect(robots).toContain("Disallow: /dev");

  const sitemap = await (await request.get("/sitemap.xml")).text();
  expect(sitemap).toContain("<loc>https://www.allfit.one/es</loc>");
  expect(sitemap).toContain("<loc>https://www.allfit.one/en</loc>");

  const english = await (await request.get("/en")).text();
  expect(english).toContain('<html lang="en"');
  expect(english).toContain('<link rel="canonical" href="https://www.allfit.one/en"/>');

  await page.goto("/es#allfit-studio");
  await expect(page.locator("#allfit-studio")).toBeInViewport();

  await page.goto("/es#allfit-os");
  await expect(page.locator("#allfit-os")).toBeInViewport();
  const [studioTop, legacyTop] = await page.evaluate(() => {
    const studio = document.querySelector("#allfit-studio");
    const legacy = document.querySelector("#allfit-os");
    if (!studio || !legacy) return [Number.NaN, Number.NaN];
    return [studio.getBoundingClientRect().top + window.scrollY, legacy.getBoundingClientRect().top + window.scrollY];
  });
  expect(Math.abs(studioTop - legacyTop)).toBeLessThanOrEqual(1);
});

// The owner closed the waitlist in November 2026 while its backend is built and the
// offer's benefits are settled. Closed, nothing on the site invites anyone to join it.
test("while the waitlist is closed, no page shows it, its form or an action to join", async ({ page, request }) => {
  test.skip(waitlistOpen, "The waitlist is open.");
  for (const language of ["es", "en"] as const) {
    await page.goto(`/${language}`);
    await expect(page.locator("#waitlist")).toHaveCount(0);
    await expect(page.locator("form")).toHaveCount(0);
    await expect(page.locator("a[href*='waitlist']")).toHaveCount(0);
    await expect(page.locator("body")).not.toContainText(/lista de espera|Únete a la lista|waitlist|Join the list|Allfit Pro|Founding Members/i);

    const page404 = await request.get(`/${language}/waitlist`);
    expect(await page404.text()).toContain('<meta name="robots" content="noindex"/>');
    await page.goto(`/${language}/waitlist`);
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Page not found.");
  }

  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto("/es");
  await page.getByRole("button", { name: "Abrir menú" }).click();
  const menu = page.getByRole("dialog", { name: "Navegación principal" });
  await expect(menu.getByRole("link", { name: "Allfit Space" })).toBeVisible();
  await expect(menu.locator("a[href*='waitlist']")).toHaveCount(0);

  const sitemap = await (await request.get("/sitemap.xml")).text();
  expect(sitemap).not.toContain("/waitlist");
});

/** Puts the top of the Fitness ID card at a share of the viewport height, with no smooth scrolling. */
async function placeFitnessIdCard(page: import("@playwright/test").Page, share: number) {
  await page.locator(".fid-card").evaluate((card, at) => {
    // The card itself moves when it is picked up, so measure the cell that holds it.
    const top = (card.parentElement ?? card).getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: top - window.innerHeight * at, behavior: "instant" });
  }, share);
}

test("the Fitness ID card acts out its controls one after another once it is in view", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/es");
  const card = page.locator(".fid-card");
  const shared = card.locator("[data-on='true']");
  const activeControl = page.locator(".fid-control[data-active='true'] h3");
  const status = card.locator(".fid-card-status [data-active='true']");

  // Above the fold the card is at rest: nothing shared, no control marked.
  await expect(card).toHaveAttribute("data-stage", "rest");
  await expect(shared).toHaveCount(0);
  await expect(activeControl).toHaveCount(0);
  await expect(status).toHaveCount(0);

  // Every stage is seen, in order and at its own pace, however the reader got here.
  await card.evaluate((element) => {
    const seen: string[] = [];
    new MutationObserver(() => seen.push((element as HTMLElement).dataset.stage ?? "")).observe(element, {
      attributes: true,
      attributeFilter: ["data-stage"],
    });
    (window as unknown as { fidStages: string[] }).fidStages = seen;
  });
  await placeFitnessIdCard(page, 0.2);

  await expect(card).toHaveAttribute("data-stage", "grant");
  await expect(shared).toHaveText(["Historial de entrenamiento", "Marcas personales"]);
  await expect(activeControl).toHaveText("Tú concedes");
  // The card names the control itself: on a phone the list is below the fold.
  await expect(status).toHaveText("Tú concedes");

  await expect(card).toHaveAttribute("data-stage", "revoke");
  await expect(shared).toHaveText(["Historial de entrenamiento"]);
  await expect(activeControl).toHaveText("Tú revocas");

  // «Tú te lo llevas»: every row is on, because all of it leaves with the person.
  await expect(card).toHaveAttribute("data-stage", "keep");
  await expect(shared).toHaveCount(8);
  await expect(activeControl).toHaveText("Tú te lo llevas");
  await expect(status).toHaveText("Tú te lo llevas");
  expect(await page.evaluate(() => (window as unknown as { fidStages: string[] }).fidStages)).toEqual([
    "grant",
    "revoke",
    "keep",
  ]);

  // A mouse over a control previews its stage, and leaving returns to where the card was.
  const revoke = await page.locator(".fid-control", { hasText: "Tú revocas" }).boundingBox();
  if (!revoke) throw new Error("the controls are not on screen");
  await page.mouse.move(revoke.x + 40, revoke.y + 20);
  await page.mouse.move(revoke.x + 60, revoke.y + 30);
  await expect(card).toHaveAttribute("data-stage", "revoke");
  await page.mouse.move(700, 880);
  await expect(card).toHaveAttribute("data-stage", "keep");

  // The list passing under a still cursor is not the reader pointing at a control.
  const concede = await page.locator(".fid-control", { hasText: "Tú concedes" }).boundingBox();
  const floating = await page.locator(".site-nav").boundingBox();
  if (!concede || !floating) throw new Error("the controls are not on screen");
  // The cursor waits just under the bars that float over the page, above the control.
  const restY = floating.y + floating.height + 12;
  expect(restY).toBeLessThan(concede.y);
  await page.mouse.move(concede.x + 40, restY);
  await page.mouse.wheel(0, concede.y - restY + 30);
  await page.waitForTimeout(400);
  // The control really is under the cursor now.
  const under = await page.evaluate(
    ([x, y]) => document.elementFromPoint(x, y)?.closest(".fid-control")?.textContent ?? "",
    [concede.x + 40, restY],
  );
  expect(under).toContain("Tú concedes");
  await expect(card).toHaveAttribute("data-stage", "keep");

  // Past the card it stays picked up; back above it, it rests and plays again on the way down.
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  await expect(card).toHaveAttribute("data-stage", "rest");
  await placeFitnessIdCard(page, 0.2);
  await expect(card).toHaveAttribute("data-stage", "grant");
});

test("Spot speaks in Allfit Space and then in Allfit Studio, and the menu leads to it", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/es");
  const [space, studio] = [page.locator(".spot-side").nth(0), page.locator(".spot-side").nth(1)];

  // Below the fold it waits: neither sentence has been said.
  await expect(space).toHaveAttribute("data-state", "rest");
  await expect(studio).toHaveAttribute("data-state", "rest");

  await page.getByRole("navigation", { name: "Navegación principal" }).getByRole("link", { name: "Spot", exact: true }).click();
  await expect(page).toHaveURL(/#spot$/);
  await expect(space).toHaveAttribute("data-state", "speaking");
  await expect(studio).toHaveAttribute("data-state", "speaking");
  await expect(space.locator(".spot-sentence")).toHaveText("Te faltan 78\u00a0g de proteína. Te armo la cena.");
  for (const side of [space, studio]) await expect(side.locator(".spot-word").last()).toHaveCSS("opacity", "1");
});

test("Spot finishes what it is saying for a reader who scrolls past", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/es");
  const panel = page.locator(".spot-panel");
  await panel.evaluate((element) => {
    window.scrollTo({ top: element.getBoundingClientRect().top + window.scrollY - 200, behavior: "instant" });
  });
  await expect(page.locator(".spot-side").first()).toHaveAttribute("data-state", "thinking");
  await page.evaluate(() => window.scrollTo({ top: document.body.scrollHeight, behavior: "instant" }));
  await expect(panel).not.toBeInViewport();
  await expect(page.locator(".spot-side[data-state='speaking']")).toHaveCount(2);
});

test("on a phone the Fitness ID card names the control it acts out, with the later ones still below the fold", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/es");
  const card = page.locator(".fid-card");
  const controls = page.locator(".fid-control");

  await placeFitnessIdCard(page, 0.2);
  await expect(card).toHaveAttribute("data-stage", "grant");
  // The first control shows under the card; the two the card goes on to act out do not.
  await expect(controls.nth(1)).not.toBeInViewport();
  await expect(controls.nth(2)).not.toBeInViewport();
  await expect(card.locator(".fid-card-status [data-active='true']")).toHaveText("Tú concedes");
  await expect(card).toHaveAttribute("data-stage", "keep");
  await expect(card.locator(".fid-card-status [data-active='true']")).toHaveText("Tú te lo llevas");
});

/** Puts the top of the Allfit Space phone at a share of the viewport height, with no smooth scrolling. */
async function placeSpacePhone(page: import("@playwright/test").Page, share: number) {
  await page.locator(".space-phone-anchor").evaluate((anchor, at) => {
    const top = anchor.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: top - window.innerHeight * at, behavior: "instant" });
  }, share);
}

test("the Allfit Space phone logs sets as it crosses the viewport, both ways", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/es");
  const phone = page.locator(".space-phone");
  const waiting = phone.locator(".space-set[data-waiting='true']");
  const volume = phone.locator(".space-live-volume");
  const sets = phone.locator(".space-live-sets");
  const rowSets = phone.locator(".space-live-row");

  // It is the Space landing's phone: a capture of the app, described for who cannot see it.
  await expect(phone.getByRole("img")).toHaveAttribute("alt", /Sesión en curso en Allfit Space/);

  // At rest the last two sets of «Dominadas» wait to be logged.
  await expect(phone).toHaveAttribute("data-logged", "0");
  await expect(waiting).toHaveCount(2);
  await expect(sets).toHaveText("5");
  await expect(volume).toHaveText("1.500");

  await placeSpacePhone(page, 0.3);
  await expect(phone).toHaveAttribute("data-logged", "1");
  await expect(waiting).toHaveCount(1);
  await expect(sets).toHaveText("6");
  await expect(volume).toHaveText("1.710");

  // With both ticked the screen is the capture as the app took it.
  await placeSpacePhone(page, 0.2);
  await expect(phone).toHaveAttribute("data-logged", "2");
  await expect(waiting).toHaveCount(0);
  await expect(sets).toHaveText("7");
  await expect(volume).toHaveText("1.920");
  await expect(rowSets).toHaveText("3 de 4");

  // The third set belongs to the next exercise.
  await placeSpacePhone(page, 0.12);
  await expect(phone).toHaveAttribute("data-logged", "3");
  await expect(sets).toHaveText("8");
  await expect(volume).toHaveText("2.280");
  await expect(rowSets).toHaveText("4 de 4");

  // Scrolling back takes the sets away again.
  await placeSpacePhone(page, 0.3);
  await expect(phone).toHaveAttribute("data-logged", "1");
  await expect(waiting).toHaveCount(1);
  await expect(rowSets).toHaveText("3 de 4");
});

/** Puts the top of the ledger's list at a share of the viewport height, with no smooth scrolling. */
async function placeLedgerList(page: import("@playwright/test").Page, share: number) {
  await page.locator(".ledger-list").evaluate((list, at) => {
    const top = list.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: top - window.innerHeight * at, behavior: "instant" });
  }, share);
}

test("the problem ledger strikes its figures out as it crosses the viewport, both ways", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/es");
  const ledger = page.locator(".ledger");
  const left = ledger.locator(".ledger-item[data-left]");

  // At rest the record is whole, and the ledger does not wait for the scroll to show itself.
  await expect(ledger).toHaveAttribute("data-left-behind", "0");
  await expect(left).toHaveCount(0);
  await expect(ledger).not.toHaveAttribute("data-reveal");

  // Part of the way through, some figures are struck out and some are not yet.
  await placeLedgerList(page, 0.5);
  await expect(ledger).toHaveAttribute("data-left-behind", /^[1-4]$/);
  const midway = Number(await ledger.getAttribute("data-left-behind"));
  await expect(left).toHaveCount(midway);

  // Past the window every figure is struck out, and the word on the left stays.
  await placeLedgerList(page, 0.05);
  await expect(ledger).toHaveAttribute("data-left-behind", "5");
  await expect(left).toHaveCount(5);
  await expect(ledger.locator(".ledger-keep-value")).toHaveText("Nada");

  // Scrolling back gives the record back.
  await placeLedgerList(page, 0.9);
  await expect(ledger).toHaveAttribute("data-left-behind", "0");
  await expect(left).toHaveCount(0);
});

/** How much of the hero's FITNESS its level covers (0 hollow, 1 solid), where its copy sits and how far the level reaches past the word. */
async function heroFitnessLevel(page: import("@playwright/test").Page) {
  return page.locator(".hero-fitness").evaluate((word) => {
    const level = word.querySelector(".hero-fitness-level");
    const copy = level?.firstElementChild;
    if (!level || !copy) throw new Error("The hero FITNESS has no level.");
    const box = word.getBoundingClientRect();
    const mask = level.getBoundingClientRect();
    const text = copy.getBoundingClientRect();
    return {
      covered: Math.round(Math.min(1, Math.max(0, (box.bottom - mask.top) / box.height)) * 100) / 100,
      // How far the copy is from sitting over the outline, in px.
      copyOffset: Math.round(Math.abs((text.top + text.bottom) / 2 - (box.top + box.bottom) / 2)),
      pastTheEnd: mask.right - box.right,
    };
  });
}

test("the hero FITNESS fills once the reader starts to scroll, whole to its last letter, and drains at the top", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/es");
  const word = page.locator(".hero-fitness");

  // The heading holds the word once: the level's copy is drawn, not written.
  expect(await word.evaluate((element) => element.textContent)).toBe("FITNESS");
  await expect(word).not.toHaveAttribute("data-filled");
  expect((await heroFitnessLevel(page)).covered).toBe(0);
  // The last S leans out of the word's box, so the level must reach past it.
  expect((await heroFitnessLevel(page)).pastTheEnd).toBeGreaterThan(8);

  await page.evaluate(() => window.scrollTo({ top: 60, behavior: "instant" }));
  await expect(word).toHaveAttribute("data-filled", "true");
  await expect.poll(async () => (await heroFitnessLevel(page)).covered).toBe(1);
  expect((await heroFitnessLevel(page)).copyOffset).toBe(0);

  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  await expect(word).not.toHaveAttribute("data-filled");
  await expect.poll(async () => (await heroFitnessLevel(page)).covered).toBe(0);
});

test("reduced motion keeps the hero, the ledger, the Fitness ID card, Spot, the Allfit Space phone and the Allfit Studio window at rest", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/es");
  await expect(page.locator("[data-landing][data-motion='on']")).toHaveCount(1);

  await placeLedgerList(page, 0.05);
  await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => setTimeout(resolve, 200))));
  await expect(page.locator(".ledger")).toHaveAttribute("data-left-behind", "0");
  await expect(page.locator(".ledger-item[data-left]")).toHaveCount(0);
  await expect(page.locator(".hero-fitness")).not.toHaveAttribute("data-filled");
  expect((await heroFitnessLevel(page)).covered).toBe(0);

  await placeFitnessIdCard(page, 0.25);
  await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => setTimeout(resolve, 200))));
  const card = page.locator(".fid-card");
  await expect(card).toHaveAttribute("data-stage", "rest");
  await expect(card.locator("[data-on='true']")).toHaveCount(0);
  expect(await card.evaluate((element) => getComputedStyle(element).transform)).toBe("none");

  // Spot's rest is the whole panel: both sentences said.
  await expect(page.locator(".spot-side[data-state='speaking']")).toHaveCount(2);
  await expect(page.locator(".spot-word").first()).toHaveCSS("opacity", "1");

  await placeSpacePhone(page, 0.12);
  await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => setTimeout(resolve, 200))));
  await expect(page.locator(".space-phone")).toHaveAttribute("data-logged", "0");
  await expect(page.locator(".space-phone .space-set[data-waiting='true']")).toHaveCount(2);

  await placeStudioWindow(page, 0.1);
  await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => setTimeout(resolve, 300))));
  expect(await studioPageOffset(page, "desktop")).toBe(0);
});

for (const language of ["es", "en"]) {
  test(`every element of the ${language} homepage stays in its box at any width`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(`/${language}`);
    await page.evaluate(() => document.fonts.ready);
    expect(await crowdedTitles(page)).toEqual([]);

    for (const width of LAYOUT_WIDTHS) {
      await page.setViewportSize({ width, height: 800 });
      await expect.poll(() => escapedElements(page), { message: `at ${width}px`, timeout: 2_000 }).toEqual([]);
    }
  });
}

test("the closing waitlist action keeps one line on every phone", async ({ page }) => {
  test.skip(!waitlistOpen, waitlistClosed);
  for (const language of ["es", "en"]) {
    await page.goto(`/${language}`);
    for (const width of [320, 344, 360, 375, 390, 412, 430]) {
      await page.setViewportSize({ width, height: 800 });
      const lines = await page.locator(".waitlist-action").evaluate((action) => {
        const range = document.createRange();
        const text = [...action.childNodes].find((node) => node.nodeType === Node.TEXT_NODE && node.textContent?.trim());
        if (!text) throw new Error("the action has no text of its own");
        range.selectNodeContents(text);
        return range.getClientRects().length;
      });
      expect(lines, `${language} at ${width}px`).toBe(1);
    }
  }
});
