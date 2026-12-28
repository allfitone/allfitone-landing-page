import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

import { ambassadorPath, visibleAmbassadors } from "@/lib/ambassadors/registry";
import { content, languages, type Language } from "@/lib/content";
import { localizedPath, siteConfig } from "@/lib/site-config";

import { escapedElements, LAYOUT_WIDTHS } from "./landing-measures";

// Every published profile runs the same checks, so a new ambassador needs no new spec. Unpublished
// profiles cannot reach this server: production builds refuse them (see ambassador-model.spec.ts).
const published = visibleAmbassadors(false);
const switchLabels: Record<Language, string> = { es: "Español", en: "English" };

async function hasNoHorizontalOverflow(page: Page) {
  return page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth);
}

test("registers at least one published profile", () => {
  expect(published.length).toBeGreaterThan(0);
});

for (const profile of published) {
  for (const language of languages) {
    const path = localizedPath(language, ambassadorPath(profile.slug));
    const copy = profile.content[language];

    test.describe(`${profile.slug} in ${language}`, () => {
      test("is reachable, profile-specific in metadata, and kept out of search", async ({ page }) => {
        const response = await page.goto(path);
        expect(response?.status()).toBe(200);

        await expect(page.locator("html")).toHaveAttribute("lang", language);
        await expect(page).toHaveTitle(copy.metaTitle);
        await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", "noindex, nofollow");
        await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", `${siteConfig.url}${path}`);
        await expect(page.locator('link[rel="alternate"][hreflang]')).toHaveCount(0);
        await expect(page.locator('meta[property="og:url"]')).toHaveAttribute("content", `${siteConfig.url}${path}`);
        await expect(page.locator('meta[property="og:title"]')).toHaveAttribute("content", copy.metaTitle);
        await expect(page.locator('meta[name="twitter:title"]')).toHaveAttribute("content", copy.metaTitle);
        await expect(page.locator('meta[name="twitter:description"]')).toHaveAttribute("content", copy.metaDescription);
        await expect(page.locator("h1")).toHaveCount(1);
        await expect(page.getByRole("heading", { level: 1 })).toHaveAccessibleName(`${profile.identity.givenName} ${profile.identity.familyName}`);
      });

      test("is the name, one sentence and the way to their Instagram, with no photo or price", async ({ page }) => {
        await page.goto(path);

        const hero = page.locator("main > section");
        await expect(hero).toHaveCount(1);
        await expect(hero).toContainText(copy.role);
        await expect(hero).toContainText(copy.lead);
        await expect(hero.locator("img")).toHaveCount(0);
        await expect(hero).not.toContainText(/\$|COP/);

        // One action, named after the network alone: the user name stays in the address.
        const action = hero.getByRole("link");
        await expect(action).toHaveCount(1);
        await expect(action).toHaveAccessibleName(`Instagram ${content[language].opensInNewTab}`);
        await expect(action).toHaveAttribute("href", `https://www.instagram.com/${profile.instagram}/`);
        await expect(action).toHaveAttribute("target", "_blank");
        await expect(action).toHaveAttribute("rel", "noopener noreferrer");
      });

      test("switches language on the same profile", async ({ page }) => {
        const other = languages.find((candidate) => candidate !== language) ?? language;
        await page.goto(path);
        // The toggle group uses a roving tab stop: once hydrated, exactly one item is in the tab order.
        await expect(page.locator('[data-slot="toggle-group-item"][tabindex="0"]')).toHaveCount(1);
        await expect(page.getByRole("button", { name: switchLabels[language] })).toHaveAttribute("aria-pressed", "true");

        await page.getByRole("button", { name: switchLabels[other] }).click();

        await expect(page).toHaveURL(new RegExp(`${localizedPath(other, ambassadorPath(profile.slug))}$`));
        await expect(page.locator("html")).toHaveAttribute("lang", other);
        await expect(page).toHaveTitle(profile.content[other].metaTitle);
      });

      test("has no serious axe findings and stays usable at 320 px", async ({ page }) => {
        await page.setViewportSize({ width: 320, height: 800 });
        await page.goto(path);
        expect(await hasNoHorizontalOverflow(page)).toBe(true);

        const controls = page.locator("button:visible, a:visible");
        const count = await controls.count();
        for (let index = 0; index < count; index += 1) {
          const box = await controls.nth(index).boundingBox();
          if (box) {
            expect(box.height, `interactive element ${index} should be at least 44 px tall`).toBeGreaterThanOrEqual(44);
          }
        }

        await page.keyboard.press("Tab");
        const focusStyle = await page.evaluate(() => {
          const element = document.activeElement;
          return element instanceof HTMLElement ? getComputedStyle(element).boxShadow : "none";
        });
        expect(focusStyle).not.toBe("none");

        const results = await new AxeBuilder({ page }).analyze();
        const seriousViolations = results.violations.filter(({ impact }) => impact === "serious" || impact === "critical");
        expect(seriousViolations).toEqual([]);
      });

      test("keeps every element in its box at any width", async ({ page }) => {
        await page.emulateMedia({ reducedMotion: "reduce" });
        await page.goto(path);
        await page.evaluate(() => document.fonts.ready);
        for (const width of LAYOUT_WIDTHS) {
          await page.setViewportSize({ width, height: 800 });
          await expect.poll(() => escapedElements(page), { message: `at ${width}px`, timeout: 2_000 }).toEqual([]);
        }
      });
    });
  }
}

test("keeps William's URLs and the legacy redirect", async ({ request }) => {
  for (const path of ["/es/ambassadors/william", "/en/ambassadors/william"]) {
    expect((await request.get(path)).status(), path).toBe(200);
  }

  const legacy = await request.get("/ambassadors/william", { maxRedirects: 0 });
  expect(legacy.status()).toBe(308);
  expect(legacy.headers().location).toMatch(/\/es\/ambassadors\/william$/);
});

test("answers unknown slugs and the missing ambassador index with a 404", async ({ request }) => {
  for (const path of ["/es/ambassadors/not-an-ambassador", "/en/ambassadors/not-an-ambassador", "/es/ambassadors", "/en/ambassadors", "/ambassadors"]) {
    expect((await request.get(path)).status(), path).toBe(404);
  }
});

test("keeps every ambassador page out of the sitemap", async ({ request }) => {
  const sitemap = await (await request.get("/sitemap.xml")).text();
  expect(sitemap).not.toContain("/ambassadors");
});
