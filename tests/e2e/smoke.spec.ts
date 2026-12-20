import { expect, test } from "@playwright/test";

test.describe("Landing — EN", () => {
  test("loads hero and core sections", async ({ page }) => {
    await page.goto("/en");
    await expect(page).toHaveTitle(/Douglas Hedman/);
    await expect(page.getByRole("heading", { level: 1 })).toContainText(
      "Douglas"
    );
    await expect(
      page.getByText("Available for work", { exact: true })
    ).toBeVisible();
    await expect(page.locator("section#about")).toBeVisible();
    await expect(page.locator("section#experience")).toBeVisible();
    await expect(page.locator("section#work")).toBeVisible();
    await expect(page.locator("section#stack")).toBeVisible();
    await expect(page.locator("section#contact")).toBeVisible();
    await expect(page.getByText("Seven projects,")).toBeVisible();
  });

  test("renders all 7 project links", async ({ page }) => {
    await page.goto("/en");
    const projectLinks = page.locator('main a[href*="/work/"]');
    expect(await projectLinks.count()).toBeGreaterThanOrEqual(7);
  });

  test("resume link points to EN pdf", async ({ page }) => {
    await page.goto("/en");
    const resume = page.getByRole("link", { name: /Resume/i }).first();
    await expect(resume).toHaveAttribute(
      "href",
      /Douglas_Hedman_CV_2026_EN\.pdf/
    );
  });

  test("html lang is en and <main> is present", async ({ page }) => {
    await page.goto("/en");
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    await expect(page.locator("main")).toBeVisible();
  });
});

test.describe("Landing — ES", () => {
  test("shows Spanish hero copy", async ({ page }) => {
    await page.goto("/es");
    await expect(page).toHaveTitle(/Desarrollador Full-Stack/);
    await expect(page.getByText("Disponible", { exact: true })).toBeVisible();
    await expect(page.getByText("Siete proyectos,")).toBeVisible();
    await expect(page.locator("html")).toHaveAttribute("lang", "es");
  });

  test("resume link points to ES pdf", async ({ page }) => {
    await page.goto("/es");
    const resume = page.getByRole("link", { name: /CV/i }).first();
    await expect(resume).toHaveAttribute(
      "href",
      /Douglas_Hedman_CV_2026_ES\.pdf/
    );
  });
});

test.describe("Experience & education", () => {
  test("lists jobs and education in EN", async ({ page }) => {
    await page.goto("/en");
    const section = page.locator("section#experience");
    await section.scrollIntoViewIfNeeded();
    await expect(section.getByText("Decorilla Interior Designs").first()).toBeVisible();
    await expect(section.getByText("Aduanas Honduras").first()).toBeVisible();
    await expect(section.getByText("Master's in Cybersecurity")).toBeVisible();
    await expect(section.getByText("Feb 2026 - Present")).toBeVisible();
  });

  test("shows an organization logo tile on every row", async ({ page }) => {
    await page.goto("/en");
    const section = page.locator("section#experience");
    await section.scrollIntoViewIfNeeded();
    // 3 trabajos + 3 estudios; freelance usa ícono en vez de imagen
    const tiles = section.getByTestId("timeline-logo");
    await expect(tiles).toHaveCount(6);
    const logos = tiles.locator("img");
    await expect(logos).toHaveCount(5);
    // Se pide cada imagen por HTTP en vez de leer `naturalWidth`: WebKit aplica
    // `upgrade-insecure-requests` de la CSP a localhost y ninguna imagen carga en dev.
    for (const img of await logos.all()) {
      const src = await img.getAttribute("src");
      expect(src).toContain("%2Fimg%2Flogos%2F");
      const res = await page.request.get(src!);
      expect(res.status()).toBe(200);
      expect(res.headers()["content-type"]).toMatch(/^image\//);
    }
  });

  test("lists jobs and education in ES", async ({ page }) => {
    await page.goto("/es");
    const section = page.locator("section#experience");
    await section.scrollIntoViewIfNeeded();
    await expect(section.getByText("Maestría en Ciberseguridad")).toBeVisible();
    await expect(section.getByText("Ago 2022 - Dic 2026")).toBeVisible();
    await expect(section.getByText("Analista de Desarrollo")).toBeVisible();
  });
});

test.describe("Language switch", () => {
  test("toggles EN → ES", async ({ page, viewport }) => {
    test.skip(
      (viewport?.width ?? 0) < 768,
      "Locale switcher click is covered at desktop viewport"
    );
    await page.goto("/en");
    await page
      .getByRole("button", { name: /switch to ES/i })
      .click();
    await expect(page).toHaveURL(/\/es/);
    await expect(page).toHaveTitle(/Desarrollador Full-Stack/);
  });

  test("toggles ES → EN", async ({ page, viewport }) => {
    test.skip(
      (viewport?.width ?? 0) < 768,
      "Locale switcher click is covered at desktop viewport"
    );
    await page.goto("/es");
    await page
      .getByRole("button", { name: /cambiar a EN/i })
      .click();
    await expect(page).toHaveURL(/\/en/);
    await expect(page).toHaveTitle(/Full-Stack Developer/);
  });
});

test.describe("Project detail — Prizio (EN)", () => {
  test("renders hero, gallery, outcomes and next project", async ({
    page,
  }) => {
    await page.goto("/en/work/prizio");
    await expect(page).toHaveTitle(/Prizio/);
    await expect(page.getByRole("heading", { level: 1 })).toContainText(
      "Prizio"
    );
    await expect(page.getByText("3,389").first()).toBeVisible();
    await expect(
      page.getByRole("link", { name: /PetLab HN/i }).first()
    ).toBeVisible();
  });

  test("navigates to next project", async ({ page, viewport }) => {
    test.skip(
      (viewport?.width ?? 0) < 768,
      "Click on next-project anchor is flaky on mobile emulator; covered at desktop viewport"
    );
    await page.goto("/en/work/prizio");
    const next = page.getByRole("link", { name: /PetLab HN/i }).last();
    await next.scrollIntoViewIfNeeded();
    await next.click();
    await expect(page).toHaveURL(/\/en\/work\/petlab/);
    await expect(page.getByRole("heading", { level: 1 })).toContainText(
      "PetLab"
    );
  });
});

test.describe("Project detail — Prizio (ES)", () => {
  test("shows translated role/platform meta", async ({ page }) => {
    await page.goto("/es/work/prizio");
    await expect(page.getByText("Desarrollador Líder")).toBeVisible();
  });
});

test.describe("Project detail — SIAC (EN)", () => {
  test("renders hero, gallery, outcomes and URL", async ({ page }) => {
    await page.goto("/en/work/siac");
    await expect(page).toHaveTitle(/SIAC/);
    await expect(page.getByRole("heading", { level: 1 })).toContainText(
      "SIAC"
    );
    await expect(page.getByText("750+").first()).toBeVisible();
    await expect(page.getByText("sistema-siac.com").first()).toBeVisible();
    await expect(page.locator('main img[src*="siac"]').first()).toBeVisible();
  });

  test("links to the live site in a new tab", async ({ page }) => {
    await page.goto("/en/work/siac");
    const live = page.getByRole("link", { name: /View live/i });
    await expect(live).toBeVisible();
    await expect(live).toHaveAttribute("href", "https://sistema-siac.com");
    await expect(live).toHaveAttribute("target", "_blank");
    await expect(live).toHaveAttribute("rel", /noopener/);
    // El dominio de la ficha también es clicable
    await expect(
      page.getByRole("link", { name: /sistema-siac\.com/ })
    ).toHaveAttribute("href", "https://sistema-siac.com");
  });
});

test.describe("Project detail — Delikatessen (ES)", () => {
  test("renders hero, gallery, outcomes and URL", async ({ page }) => {
    await page.goto("/es/work/delikatessen");
    await expect(page.getByRole("heading", { level: 1 })).toContainText(
      "Delikatessen"
    );
    await expect(page.getByText("500+").first()).toBeVisible();
    await expect(page.getByText("delikatessenhn.com").first()).toBeVisible();
    await expect(page.locator('main img[src*="deli"]').first()).toBeVisible();
    await expect(
      page.getByRole("link", { name: /Ver en vivo/i })
    ).toHaveAttribute("href", "https://delikatessenhn.com");
  });
});

test.describe("Live site links", () => {
  test("Folium Labs and El Arca case studies link to production", async ({
    page,
  }) => {
    for (const [slug, href] of [
      ["folium", "https://folium-labs.com"],
      ["arca", "https://elarcadehonduras.org"],
    ]) {
      await page.goto(`/en/work/${slug}`);
      await expect(
        page.getByRole("link", { name: /View live/i })
      ).toHaveAttribute("href", href);
    }
  });

  test("undeployed projects show no live link", async ({ page }) => {
    for (const slug of ["prizio", "petlab", "equine"]) {
      await page.goto(`/en/work/${slug}`);
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
      await expect(page.getByRole("link", { name: /View live/i })).toHaveCount(0);
    }
  });

  test("featured cards link to live sites", async ({ page }) => {
    await page.goto("/en");
    const work = page.locator("section#work");
    await expect(
      work.locator('a[href="https://sistema-siac.com"]')
    ).toHaveCount(1);
    await expect(
      work.locator('a[href="https://delikatessenhn.com"]')
    ).toHaveCount(1);
  });
});

test.describe("Retired projects", () => {
  test("PrintShop and Pharmacy no longer resolve", async ({ request }) => {
    for (const path of ["/en/work/printshop", "/es/work/pharmacy"]) {
      const r = await request.get(path);
      expect(r.status()).toBe(404);
    }
  });
});

test.describe("Last project wraps back to index", () => {
  test("El Arca links back to home", async ({ page }) => {
    await page.goto("/en/work/arca");
    const backLink = page
      .getByRole("link", { name: /Back to index/i })
      .last();
    await expect(backLink).toHaveAttribute("href", /\/en$/);
  });
});

test.describe("SEO surfaces", () => {
  test("sitemap lists 16 URLs (2 landings + 14 projects)", async ({
    request,
  }) => {
    const r = await request.get("/sitemap.xml");
    expect(r.ok()).toBe(true);
    const body = await r.text();
    const urls = body.match(/<url>/g) ?? [];
    expect(urls.length).toBe(16);
    expect(body).toContain("/en/work/prizio");
    expect(body).toContain("/es/work/prizio");
    expect(body).not.toContain("/work/spotify");
    expect(body).toContain("x-default");
    // Dominio público real: douglashedman.com no está registrado
    expect(body).toContain("https://douglashedman.vercel.app/en/work/siac");
    expect(body).not.toContain("douglashedman.com");
  });

  test("canonical points to the public vercel.app domain", async ({ page }) => {
    await page.goto("/es");
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      "href",
      "https://douglashedman.vercel.app/es"
    );
  });

  test("robots.txt responds 200", async ({ request }) => {
    const r = await request.get("/robots.txt");
    expect(r.ok()).toBe(true);
  });

  test("security headers are set", async ({ request }) => {
    const r = await request.get("/en");
    expect(r.headers()["content-security-policy"]).toBeTruthy();
    expect(r.headers()["x-frame-options"]).toBe("DENY");
    expect(r.headers()["referrer-policy"]).toBe(
      "strict-origin-when-cross-origin"
    );
  });

  test("JSON-LD Person is present", async ({ page }) => {
    await page.goto("/en");
    const json = await page
      .locator('script[type="application/ld+json"]')
      .innerHTML();
    const data = JSON.parse(json);
    expect(data["@type"]).toBe("Person");
    expect(data.name).toBe("Douglas Hedman");
    expect(data.knowsLanguage).toContain("en");
    expect(data.knowsLanguage).toContain("es");
  });
});
