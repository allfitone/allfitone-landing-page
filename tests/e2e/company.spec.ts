import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

import { contactPath, whatsappUrl } from "@/lib/contact";
import { content, languages, type Language } from "@/lib/content";
import { aboutPath, localizedPath, siteConfig } from "@/lib/site-config";

import { escapedElements, LAYOUT_WIDTHS } from "./landing-measures";

const messagesUrl = "https://api.allfit.one/site/v1/contact-messages";

/** Answers the form in the API's place, so no test writes to the team, and keeps what was sent. */
async function answerWith(page: Page, answer: { status: number } | "unreachable") {
  const sent: unknown[] = [];
  await page.route(messagesUrl, async (route) => {
    if (route.request().method() === "POST") sent.push(route.request().postDataJSON());
    if (answer === "unreachable") return route.abort();
    await route.fulfill({
      status: answer.status,
      headers: { "access-control-allow-origin": "*", "access-control-allow-headers": "content-type" },
    });
  });
  return sent;
}

async function fillForm(page: Page, language: Language) {
  const copy = content[language].contactForm;
  await page.getByLabel(copy.name, { exact: true }).fill("Ana Ruiz");
  await page.getByLabel(copy.email, { exact: true }).fill("ana@example.com");
  await page.getByLabel(copy.message, { exact: true }).fill("Hola, tengo un gimnasio.");
  await page.getByRole("checkbox").click();
}

for (const language of languages) {
  const copy = content[language];

  test.describe(`company pages in ${language}`, () => {
    test("the footer's company column leads to both, from any page with that footer", async ({ page }) => {
      for (const path of ["", aboutPath, contactPath, "/ambassadors/william"]) {
        await page.goto(localizedPath(language, path));
        const company = page.locator("footer").getByRole("navigation", { name: copy.footerCompany });
        await expect(company.getByRole("link")).toHaveText([copy.about, copy.contact]);
        await expect(company.getByRole("link", { name: copy.about })).toHaveAttribute("href", localizedPath(language, aboutPath));
        await expect(company.getByRole("link", { name: copy.contact })).toHaveAttribute("href", localizedPath(language, contactPath));

        // Off the homepage, its sections are still one click away.
        const explore = page.locator("footer").getByRole("navigation", { name: copy.footerExplore });
        const home = path === "" ? "" : localizedPath(language);
        await expect(explore.getByRole("link", { name: copy.navSpot })).toHaveAttribute("href", `${home}#spot`);
      }
    });

    test("«About us» is its title alone, and stays out of search", async ({ page }) => {
      await page.goto(localizedPath(language, aboutPath));
      await expect(page.getByRole("heading", { level: 1 })).toHaveText(copy.about);
      await expect(page.locator("main > section")).toHaveCount(1);
      await expect(page.locator("main > section").locator("p, a, button")).toHaveCount(0);
      await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", "noindex, follow");
    });

    test("«Contact» can be found, and opens the official WhatsApp chat", async ({ page }) => {
      const path = localizedPath(language, contactPath);
      await page.goto(path);
      await expect(page.getByRole("heading", { level: 1 })).toHaveText(copy.contact);
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", `${siteConfig.url}${path}`);
      await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", "index, follow");

      expect(whatsappUrl).toBe("https://wa.me/573001244135");
      const chat = page.getByRole("link", { name: `${copy.contactWhatsApp} ${copy.opensInNewTab}` });
      await expect(chat).toHaveAttribute("href", whatsappUrl);
      await expect(chat).toHaveAttribute("target", "_blank");
      await expect(chat).toHaveAttribute("rel", "noopener noreferrer");
    });

    test("an empty form says what each field needs and sends nothing", async ({ page }) => {
      const sent = await answerWith(page, { status: 202 });
      await page.goto(localizedPath(language, contactPath));
      const { contactForm } = copy;
      await page.getByRole("button", { name: contactForm.submit }).click();

      for (const error of [contactForm.errorName, contactForm.errorEmail, contactForm.errorMessage, contactForm.errorConsent]) {
        await expect(page.getByText(error)).toBeVisible();
      }
      await expect(page.getByLabel(contactForm.name, { exact: true })).toBeFocused();
      await expect(page.locator("form").getByRole("alert")).toHaveText(contactForm.errorName);

      await page.getByLabel(contactForm.email, { exact: true }).fill("ana@example");
      await expect(page.getByText(contactForm.errorEmail)).toHaveCount(0);
      await page.getByRole("button", { name: contactForm.submit }).click();
      await expect(page.getByText(contactForm.errorEmailShape)).toBeVisible();
      expect(sent).toEqual([]);
    });

    test("a complete form sends the message once and confirms where the answer goes", async ({ page }) => {
      const sent = await answerWith(page, { status: 202 });
      await page.goto(localizedPath(language, contactPath));
      await fillForm(page, language);
      await page.getByRole("button", { name: copy.contactForm.submit }).click();

      const confirmation = page.getByRole("heading", { name: copy.contactForm.sentTitle });
      await expect(confirmation).toBeFocused();
      await expect(page.getByText("ana@example.com")).toBeVisible();
      expect(sent).toEqual([
        { name: "Ana Ruiz", email: "ana@example.com", message: "Hola, tengo un gimnasio.", language, consent: true },
      ]);

      await page.getByRole("button", { name: copy.contactForm.again }).click();
      await expect(page.getByLabel(copy.contactForm.message, { exact: true })).toHaveValue("");
    });

    for (const [name, answer, error] of [
      ["the API fails", { status: 500 }, "failed"],
      ["there is no connection", "unreachable", "failed"],
      ["the connection wrote too often", { status: 429 }, "rateLimited"],
    ] as const) {
      test(`when ${name}, it says so and keeps the message`, async ({ page }) => {
        await answerWith(page, answer);
        await page.goto(localizedPath(language, contactPath));
        await fillForm(page, language);
        await page.getByRole("button", { name: copy.contactForm.submit }).click();
        await expect(page.getByText(copy.contactForm[error])).toBeVisible();
        await expect(page.getByLabel(copy.contactForm.message, { exact: true })).toHaveValue("Hola, tengo un gimnasio.");
      });
    }

    for (const path of [aboutPath, contactPath]) {
      test(`${path} has no serious axe findings and keeps every element in its box at any width`, async ({ page }) => {
        await page.emulateMedia({ reducedMotion: "reduce" });
        await page.goto(localizedPath(language, path));
        await page.evaluate(() => document.fonts.ready);
        for (const width of LAYOUT_WIDTHS) {
          await page.setViewportSize({ width, height: 800 });
          await expect.poll(() => escapedElements(page), { message: `at ${width}px`, timeout: 2_000 }).toEqual([]);
        }

        await page.setViewportSize({ width: 320, height: 800 });
        const { violations } = await new AxeBuilder({ page }).analyze();
        expect(violations.filter(({ impact }) => impact === "serious" || impact === "critical")).toEqual([]);
      });
    }
  });
}

test("lists the contact page in the sitemap, and not «About us» while it is empty", async ({ request }) => {
  const sitemap = await (await request.get("/sitemap.xml")).text();
  for (const language of languages) {
    expect(sitemap).toContain(`<loc>${siteConfig.url}${localizedPath(language, contactPath)}</loc>`);
  }
  expect(sitemap).not.toContain(aboutPath);
});
