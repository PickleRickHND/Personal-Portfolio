import { expect, test } from "@playwright/test";

import { projects } from "../../src/lib/portfolio-data";

// WebKit aplica `upgrade-insecure-requests` de la CSP a http://localhost: los
// scripts y las navegaciones por clic salen a https://localhost y fallan por TLS,
// así que la página no hidrata. En CI el proyecto mobile corre en Chromium.
const WEBKIT_LOCALHOST =
  "WebKit upgrades http://localhost to https (CSP), so clicks cannot navigate";

test.describe("Locale detection on /", () => {
  // Cada caso en su propio test: el contexto de request es nuevo y no arrastra
  // la cookie de idioma de un caso anterior.
  for (const [acceptLanguage, target] of [
    ["es-HN,es;q=0.9", "/es"],
    ["en-US,en;q=0.9", "/en"],
    ["fr-FR,fr;q=0.9", "/en"],
  ]) {
    test(`Accept-Language ${acceptLanguage} redirects to ${target}`, async ({
      request,
      baseURL,
    }) => {
      const r = await request.get("/", {
        headers: { "accept-language": acceptLanguage },
        maxRedirects: 0,
      });
      expect(r.status()).toBe(307);
      expect(new URL(r.headers().location, baseURL).pathname).toBe(target);
    });
  }
});

test.describe("Language switch on a case study", () => {
  test("EN → ES keeps the same project", async ({ page, browserName }) => {
    test.skip(browserName === "webkit", WEBKIT_LOCALHOST);
    await page.goto("/en/work/siac");
    await page.getByRole("button", { name: /switch to ES/i }).click();
    await expect(page).toHaveURL(/\/es\/work\/siac$/);
    await expect(page.locator("html")).toHaveAttribute("lang", "es");
    await expect(page.getByRole("link", { name: /Ver en vivo/i })).toHaveAttribute(
      "href",
      "https://sistema-siac.com"
    );
  });

  test("ES → EN keeps the same project", async ({ page, browserName }) => {
    test.skip(browserName === "webkit", WEBKIT_LOCALHOST);
    await page.goto("/es/work/petlab");
    await page.getByRole("button", { name: /cambiar a EN/i }).click();
    await expect(page).toHaveURL(/\/en\/work\/petlab$/);
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("PetLab");
  });
});

test.describe("Case studies in Spanish", () => {
  test("every project renders its page in /es", async ({ page }) => {
    for (const project of projects) {
      const res = await page.goto(`/es/work/${project.slug}`);
      expect(res?.status(), project.slug).toBe(200);
      await expect(page.locator("html")).toHaveAttribute("lang", "es");
      await expect(page.getByRole("heading", { level: 1 })).toHaveText(
        `${project.name}.`
      );
      await expect(page).toHaveTitle(new RegExp(project.name));
    }
  });
});

test.describe("Site navigation", () => {
  test("nav links jump to the landing sections", async ({ page, viewport }) => {
    test.skip(
      (viewport?.width ?? 0) < 768,
      "Section links are hidden below md; mobile uses the brand link"
    );
    await page.goto("/en");
    const nav = page.getByRole("navigation");
    for (const [label, id] of [
      ["Work", "work"],
      ["Experience", "experience"],
      ["Contact", "contact"],
    ]) {
      await nav.getByRole("link", { name: label, exact: true }).click();
      await expect(page).toHaveURL(new RegExp(`/en/?#${id}$`));
      await expect(page.locator(`section#${id}`)).toBeInViewport();
    }
  });

  test("case study nav returns to the work section", async ({
    page,
    viewport,
  }) => {
    test.skip(
      (viewport?.width ?? 0) < 768,
      "The Work link is hidden below md; mobile uses the brand link"
    );
    await page.goto("/es/work/folium");
    await page
      .getByRole("navigation")
      .getByRole("link", { name: "Trabajo", exact: true })
      .click();
    await expect(page).toHaveURL(/\/es\/?#work$/);
    await expect(page.locator("section#work")).toBeInViewport();
  });

  test("brand link on a case study goes back to the landing", async ({
    page,
    browserName,
  }) => {
    test.skip(browserName === "webkit", WEBKIT_LOCALHOST);
    await page.goto("/es/work/equine");
    await page.getByRole("link", { name: "Volver al índice" }).click();
    await expect(page).toHaveURL(/\/es$/);
    await expect(page.locator("section#work")).toBeAttached();
  });

  test("landing project rows open their case study", async ({
    page,
    browserName,
  }) => {
    test.skip(browserName === "webkit", WEBKIT_LOCALHOST);
    await page.goto("/en");
    const row = page.locator('section#work a[href="/en/work/equine"]').first();
    await row.scrollIntoViewIfNeeded();
    await row.click();
    await expect(page).toHaveURL(/\/en\/work\/equine$/);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  });
});
