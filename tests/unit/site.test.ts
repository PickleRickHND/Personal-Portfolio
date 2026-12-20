import { afterEach, describe, expect, it, vi } from "vitest";

import { getSiteUrl, isProductionDeploy } from "../../src/lib/site";

// `getSiteUrl` alimenta canonical, hreflang, sitemap, robots y el JSON-LD;
// `isProductionDeploy` decide si un deploy se indexa (robots.txt y meta robots).
describe("site url", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("defaults to the public vercel.app domain", () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "");
    vi.stubEnv("VERCEL_ENV", "");
    vi.stubEnv("VERCEL_URL", "");
    expect(getSiteUrl()).toBe("https://douglashedman.vercel.app");
  });

  it("prefers NEXT_PUBLIC_SITE_URL and drops the trailing slash", () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://example.dev/");
    vi.stubEnv("VERCEL_ENV", "preview");
    vi.stubEnv("VERCEL_URL", "preview-abc.vercel.app");
    expect(getSiteUrl()).toBe("https://example.dev");
  });

  it("uses the deployment URL on Vercel previews", () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "");
    vi.stubEnv("VERCEL_ENV", "preview");
    vi.stubEnv("VERCEL_URL", "preview-abc.vercel.app");
    expect(getSiteUrl()).toBe("https://preview-abc.vercel.app");
  });

  it("keeps the public domain on production deploys", () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "");
    vi.stubEnv("VERCEL_ENV", "production");
    vi.stubEnv("VERCEL_URL", "douglas-hedman-portfolio-xyz.vercel.app");
    expect(getSiteUrl()).toBe("https://douglashedman.vercel.app");
  });
});

describe("production deploy detection", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("follows VERCEL_ENV on Vercel, so previews are not indexed", () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("VERCEL_ENV", "preview");
    expect(isProductionDeploy()).toBe(false);
    vi.stubEnv("VERCEL_ENV", "development");
    expect(isProductionDeploy()).toBe(false);
    vi.stubEnv("VERCEL_ENV", "production");
    expect(isProductionDeploy()).toBe(true);
  });

  it("falls back to NODE_ENV outside Vercel", () => {
    vi.stubEnv("VERCEL_ENV", "");
    vi.stubEnv("NODE_ENV", "production");
    expect(isProductionDeploy()).toBe(true);
    vi.stubEnv("NODE_ENV", "development");
    expect(isProductionDeploy()).toBe(false);
  });
});
