import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

// WCAG 2.2 nivel A y AA (axe agrupa las reglas por versión de la norma).
const WCAG_TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];

// Landing en ambos idiomas y un case study de cada modo visual
// (capturas de escritorio y teléfonos).
const PAGES = ["/en", "/es", "/en/work/siac", "/es/work/prizio"];

// Los `Reveal` empiezan con opacidad 0 y solo se animan al entrar en el
// viewport: se recorre la página entera y se espera a que terminen las
// animaciones finitas para que axe mida el contraste de los colores finales.
async function revealWholePage(page: Page) {
  await page.evaluate(async () => {
    const step = Math.max(window.innerHeight / 2, 200);
    for (let y = 0; y < document.body.scrollHeight; y += step) {
      window.scrollTo(0, y);
      await new Promise((resolve) => setTimeout(resolve, 60));
    }
    window.scrollTo(0, 0);
  });
  await page.waitForFunction(() =>
    document
      .getAnimations()
      .filter((a) => a.effect?.getComputedTiming().iterations !== Infinity)
      .every((a) => a.playState !== "running")
  );
}

test.describe("Accessibility (axe, WCAG 2.2 A/AA)", () => {
  for (const path of PAGES) {
    test(`${path} has no violations`, async ({ page }) => {
      await page.goto(path);
      await revealWholePage(page);

      const results = await new AxeBuilder({ page })
        .withTags(WCAG_TAGS)
        // Indicador de Next.js en `next dev`; no existe en producción.
        .exclude("nextjs-portal")
        .analyze();

      // Solo id y selectores: el mensaje de error queda legible si falla.
      const violations = results.violations.map((v) => ({
        id: v.id,
        impact: v.impact,
        targets: v.nodes.map((n) => n.target.join(" ")),
      }));
      expect(violations).toEqual([]);
    });
  }
});
