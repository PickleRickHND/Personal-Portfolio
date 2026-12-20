import { expect, test } from "@playwright/test";

test.describe("Contact channels", () => {
  for (const locale of ["en", "es"]) {
    test(`email and social links point to the real profiles (${locale})`, async ({
      page,
    }) => {
      await page.goto(`/${locale}`);
      const contact = page.locator("section#contact");
      await contact.scrollIntoViewIfNeeded();

      await expect(
        contact.getByRole("link", { name: /douglashedman@yahoo\.es/ })
      ).toHaveAttribute("href", "mailto:douglashedman@yahoo.es");

      for (const [name, href] of [
        ["GitHub", "https://github.com/PickleRickHND"],
        ["LinkedIn", "https://www.linkedin.com/in/douglashedman/"],
        ["WhatsApp", "https://wa.me/50489041949"],
      ]) {
        const link = contact.getByRole("link", { name: new RegExp(name) });
        await expect(link).toBeVisible();
        await expect(link).toHaveAttribute("href", href);
        // Pestaña nueva sin acceso a `window.opener`
        await expect(link).toHaveAttribute("target", "_blank");
        await expect(link).toHaveAttribute("rel", /noopener/);
      }
    });
  }
});

test.describe("Resume download", () => {
  for (const [locale, file] of [
    ["en", "Douglas_Hedman_CV_2026_EN.pdf"],
    ["es", "Douglas_Hedman_CV_2026_ES.pdf"],
  ]) {
    test(`nav and contact buttons serve the ${locale.toUpperCase()} PDF`, async ({
      page,
    }) => {
      await page.goto(`/${locale}`);
      // Botón del nav y botón de la sección de contacto
      const links = page.locator(`a[href="/resume/${file}"]`);
      await expect(links).toHaveCount(2);
      for (const link of await links.all()) {
        await expect(link).toHaveAttribute("target", "_blank");
        await expect(link).toHaveAttribute("rel", /noopener/);
      }

      const res = await page.request.get(`/resume/${file}`);
      expect(res.status()).toBe(200);
      expect(res.headers()["content-type"]).toBe("application/pdf");
      // Archivo PDF real, no una página de error servida con otro tipo
      const body = await res.body();
      expect(body.subarray(0, 5).toString("latin1")).toBe("%PDF-");
      expect(body.length).toBeGreaterThan(10_000);
    });
  }
});
