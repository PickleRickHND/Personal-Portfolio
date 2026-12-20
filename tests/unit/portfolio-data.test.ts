import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

import {
  getNextProject,
  getProject,
  getProjectHref,
  portfolio,
  projects,
} from "../../src/lib/portfolio-data";

function flattenKeys(value: unknown, prefix = ""): string[] {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return [prefix];
  }

  return Object.entries(value).flatMap(([key, child]) =>
    flattenKeys(child, prefix ? `${prefix}.${key}` : key)
  );
}

describe("portfolio data", () => {
  it("defines seven uniquely addressable projects with tracked images", () => {
    expect(projects).toHaveLength(7);
    expect(new Set(projects.map((project) => project.id)).size).toBe(7);
    expect(new Set(projects.map((project) => project.slug)).size).toBe(7);

    for (const project of projects) {
      const images = [
        project.image,
        project.image2,
        ...project.gallery,
        ...(project.mobileGallery ?? []),
      ];

      expect(images.length).toBeGreaterThan(1);
      for (const image of images) {
        expect(existsSync(resolve("public", image.slice(1)))).toBe(true);
      }
    }
  });

  it("keeps lookup and sequential navigation aligned with display order", () => {
    expect(getProject("prizio")?.name).toBe("Prizio");
    expect(getProject("missing")).toBeUndefined();
    expect(getNextProject("siac")?.slug).toBe("delikatessen");
    expect(getNextProject("delikatessen")?.slug).toBe("prizio");
    expect(getNextProject("equine")?.slug).toBe("arca");
    expect(getNextProject("arca")).toBeNull();
    // Proyectos retirados del portafolio
    expect(getProject("printshop")).toBeUndefined();
    expect(getProject("pharmacy")).toBeUndefined();
    expect(getNextProject("missing")).toBeNull();
  });

  it("links only deployed projects to their live sites over https", () => {
    // Dominio pelado: sin protocolo, ruta ni barra final (se muestra tal cual)
    for (const project of projects) {
      if (project.url === null) {
        expect(getProjectHref(project)).toBeNull();
        continue;
      }
      expect(project.url).toMatch(/^[a-z0-9-]+(\.[a-z0-9-]+)+$/);
      expect(getProjectHref(project)).toBe(`https://${project.url}`);
    }

    const deployed = projects.filter((p) => p.url !== null).map((p) => p.slug);
    expect(deployed).toEqual(["siac", "delikatessen", "folium", "arca"]);
    expect(getProjectHref(getProject("arca")!)).toBe(
      "https://elarcadehonduras.org"
    );
  });

  it("keeps English and Spanish message keys synchronized", () => {
    const en = JSON.parse(readFileSync(resolve("messages/en.json"), "utf8"));
    const es = JSON.parse(readFileSync(resolve("messages/es.json"), "utf8"));
    const enKeys = flattenKeys(en).sort();
    const esKeys = flattenKeys(es).sort();

    expect(esKeys).toEqual(enKeys);
    for (const project of projects) {
      expect(en.projects[project.i18nKey]).toBeDefined();
      expect(es.projects[project.i18nKey]).toBeDefined();
    }
  });

  it("keeps the public stack aligned with the current project toolchains", () => {
    expect(portfolio.social.linkedin).toBe("douglashedman");
    expect(portfolio.stack.Testing).toEqual(
      expect.arrayContaining([
        "Cypress",
        "Playwright",
        "Vitest",
        "Pest",
        "Jest",
        "Flutter Test",
      ])
    );
    expect(portfolio.stack.Observability).toEqual(["Sentry"]);
    expect(portfolio.stack.Testing).not.toContain("Sentry");
    expect(portfolio.stack.Backend).toContain("FastAPI");
    // Stack del puesto en Aduanas
    expect(portfolio.stack.Languages).toContain("Java");
    expect(portfolio.stack.Backend).toEqual(expect.arrayContaining(["Spring Boot", "Struts"]));

    expect(getProject("spotify")).toBeUndefined();
    expect(getProject("folium")?.url).toBe("folium-labs.com");
    expect(getProject("siac")?.url).toBe("sistema-siac.com");
    expect(getProject("delikatessen")?.url).toBe("delikatessenhn.com");
    expect(portfolio.stack.AI).toEqual(["Claude Code", "Codex", "Cursor"]);
  });

  it("defines every experience and education entry in both locales", () => {
    const en = JSON.parse(readFileSync(resolve("messages/en.json"), "utf8"));
    const es = JSON.parse(readFileSync(resolve("messages/es.json"), "utf8"));
    const ids = [...portfolio.experience, ...portfolio.education];

    expect(portfolio.experience).toEqual(["aduanas", "decorilla", "freelance"]);
    expect(portfolio.education).toContain("unitec");
    for (const id of ids) {
      for (const messages of [en, es]) {
        const item = messages.experience.items[id];
        expect(item).toBeDefined();
        expect(item.period).toMatch(/\d{4}/);
        expect(item.role.length).toBeGreaterThan(0);
        expect(item.org.length).toBeGreaterThan(0);
      }
    }
    // Cada fila declara su logo (o `null` explícito) y el archivo existe en public/
    expect(Object.keys(portfolio.logos).sort()).toEqual([...ids].sort());
    for (const id of ids) {
      const logo = portfolio.logos[id];
      if (logo === null) continue;
      expect(logo).toMatch(/^\/img\/logos\/[a-z]+\.png$/);
      expect(existsSync(resolve("public", `.${logo}`))).toBe(true);
    }
    // Solo el trabajo freelance va sin logo de organización
    expect(ids.filter((id) => portfolio.logos[id] === null)).toEqual(["freelance"]);
    // Toda la educación lleva descripción, igual que la maestría
    for (const id of portfolio.education) {
      expect(en.experience.items[id].summary.length).toBeGreaterThan(0);
      expect(es.experience.items[id].summary.length).toBeGreaterThan(0);
    }
    // Misma cifra que el CV: "más de 5 aplicaciones web en producción"
    expect(portfolio.stats[0]).toEqual({ n: "5+", labelKey: "projectsBuilt" });
    expect(es.experience.items.decorilla.period).toBe("Ago 2022 - Dic 2026");
    expect(en.experience.items.freelance.period).toBe("Feb 2026 - Present");
    // Puesto actual, igual que el CV
    expect(en.experience.items.aduanas.period).toBe("Dec 2026 - Present");
    expect(es.experience.items.aduanas.role).toBe("Analista de Desarrollo");
  });

  it("does not reintroduce stale project claims in either locale", () => {
    const en = JSON.parse(readFileSync(resolve("messages/en.json"), "utf8"));
    const es = JSON.parse(readFileSync(resolve("messages/es.json"), "utf8"));

    expect(en.hero.tagline).toContain("more than four years");
    expect(es.hero.tagline).toContain("más de cuatro años");
    expect(en.projects.equine.outcomes.a.n).toBe("7");
    expect(es.projects.equine.outcomes.a.n).toBe("7");
    expect(en.projects.siac.outcomes.a.n).toBe("22");
    expect(es.projects.siac.outcomes.a.n).toBe("22");
    expect(en.projects.delikatessen.outcomes.a.n).toBe("500+");
    expect(es.projects.delikatessen.outcomes.a.n).toBe("500+");
    expect(en.projects.printshop).toBeUndefined();
    expect(es.projects.pharmacy).toBeUndefined();
    expect(en.projects.spotify).toBeUndefined();
    expect(es.projects.spotify).toBeUndefined();

    for (const messages of [en, es]) {
      const serialized = JSON.stringify(messages);
      expect(serialized).not.toContain("stock reservation");
      expect(serialized).not.toContain("reserva de stock");
      expect(serialized).not.toContain("nine organs");
      expect(serialized).not.toContain("nueve órganos");
      expect(serialized).not.toContain("Cypress suite");
      expect(serialized).not.toContain("suite Cypress");
      // Cifras de negocio sin respaldo verificable
      expect(serialized).not.toContain("420+");
      expect(serialized).not.toContain("99.2%");
      expect(serialized).not.toContain("180+");
      expect(serialized).not.toContain("~100%");
      expect(serialized).not.toContain("first Flutter app");
      expect(serialized).not.toContain("primera app Flutter");
      expect(serialized).not.toContain("foliumlabs.com");
      expect(serialized).not.toContain("Gemini");
      // Textos humanizados: sin rayas (—) y sin Prizio "en reactivación"
      expect(serialized).not.toContain("—");
      expect(serialized.toLowerCase()).not.toContain("reactiv");
    }
  });
});
