import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const site = "https://www.allfit.one";
const path = "/ai-information";

test("publishes the information for AI as an indexable page in both languages", async ({ request }) => {
  const sitemap = await (await request.get("/sitemap.xml")).text();
  for (const language of ["es", "en"] as const) {
    const response = await request.get(`/${language}${path}`);
    expect(response.ok()).toBe(true);
    const html = await response.text();
    expect(html).toContain(`<link rel="canonical" href="${site}/${language}${path}"/>`);
    expect(html).toContain(`<link rel="alternate" hrefLang="es" href="${site}/es${path}"/>`);
    expect(html).toContain(`<link rel="alternate" hrefLang="en" href="${site}/en${path}"/>`);
    expect(html).not.toContain("noindex");
    expect(sitemap).toContain(`<loc>${site}/${language}${path}</loc>`);
  }
});

test("serves llms.txt as plain text with the page's own facts", async ({ page, request }) => {
  const response = await request.get("/llms.txt");
  expect(response.ok()).toBe(true);
  expect(response.headers()["content-type"]).toContain("text/plain");
  const text = await response.text();
  expect(text).toMatch(/^# Allfit One\n/);
  expect(text).toContain(`(${site}/es${path})`);
  expect(text).not.toContain("Backoffice");

  await page.goto(`/en${path}`);
  const facts = await page.locator(".legal-section .legal-text, .legal-section .legal-list li").allInnerTexts();
  expect(facts.length).toBeGreaterThan(0);
  for (const fact of facts) expect(text).toContain(fact);
});

test("the information for AI has no accessibility violations and fits the screen", async ({ page }) => {
  await page.goto(`/es${path}`);
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
});
