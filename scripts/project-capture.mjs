import { chromium } from "@playwright/test";
import { resolve } from "node:path";

// Captura screenshots de proyectos desde sus sitios en producción para la
// galería de los case studies. Uso: node scripts/project-capture.mjs [id...]
// (sin argumentos captura todos los proyectos definidos abajo).
//
// `siac-app` captura las pantallas internas de SIAC desde su entorno LOCAL
// (Supabase en Docker + `pnpm dev`, con datos demo del seed), nunca desde
// producción. Requiere SIAC_LOCAL_URL, SIAC_COMPANY_ID, SIAC_DEMO_EMAIL y
// SIAC_DEMO_PASSWORD (y SIAC_INVOICE_ID) en el entorno; las credenciales no se escriben aquí.

const OUT = resolve("./public/img/portfolio");

// Proporciones de los frames: desktop 16:10 (browser-frame / gallery-carousel)
// y mobile 9:19 (carrusel "phone").
const DESKTOP = { width: 1440, height: 900, deviceScaleFactor: 1 };
const MOBILE = {
  width: 390,
  height: 823,
  deviceScaleFactor: 2,
  isMobile: true,
  hasTouch: true,
};

const projects = {
  folium: {
    // Consentimiento rechazado: sin banner y sin hits de analytics.
    storage: { "folium-cookie-consent": "declined" },
    shots: [
      { file: "folium1.png", device: DESKTOP, url: "https://www.folium-labs.com/es" },
      { file: "folium2.png", device: DESKTOP, url: "https://www.folium-labs.com/es/servicios" },
      { file: "folium3.png", device: DESKTOP, url: "https://www.folium-labs.com/es/blog/alfa-cronbach-guia" },
      { file: "folium4.png", device: MOBILE, url: "https://www.folium-labs.com/es" },
      { file: "folium5.png", device: MOBILE, url: "https://www.folium-labs.com/es/servicios" },
    ],
  },
  arca: {
    storage: { "analytics-consent": "denied" },
    shots: [
      { file: "arca1.png", device: DESKTOP, url: "https://www.elarcadehonduras.org/es" },
      { file: "arca2.png", device: DESKTOP, url: "https://www.elarcadehonduras.org/es/programas" },
      { file: "arca3.png", device: DESKTOP, url: "https://www.elarcadehonduras.org/es", anchor: "#galeria" },
      { file: "arca_m1.png", device: MOBILE, url: "https://www.elarcadehonduras.org/es" },
      { file: "arca_m2.png", device: MOBILE, url: "https://www.elarcadehonduras.org/es", anchor: "#donativos" },
    ],
  },
  delikatessen: {
    storage: {},
    shots: [
      { file: "deli1.png", device: DESKTOP, url: "https://www.delikatessenhn.com/" },
      { file: "deli2.png", device: DESKTOP, url: "https://www.delikatessenhn.com/cortes-premium" },
      { file: "deli3.png", device: DESKTOP, url: "https://www.delikatessenhn.com/recetas" },
      { file: "deli4.png", device: DESKTOP, url: "https://www.delikatessenhn.com/mayoristas" },
      { file: "deli_m1.png", device: MOBILE, url: "https://www.delikatessenhn.com/" },
      { file: "deli_m2.png", device: MOBILE, url: "https://www.delikatessenhn.com/tienda" },
    ],
  },
  // Landing pública de SIAC en producción (sin iniciar sesión).
  siac: {
    storage: {},
    shots: [
      { file: "siac1.png", device: DESKTOP, url: "https://www.sistema-siac.com/es" },
      { file: "siac_m1.png", device: MOBILE, url: "https://www.sistema-siac.com/es" },
    ],
  },
};

// Pantallas internas de SIAC: solo contra el entorno local con datos demo.
const SIAC_LOCAL = process.env.SIAC_LOCAL_URL ?? "http://localhost:3000";
const SIAC_COMPANY = process.env.SIAC_COMPANY_ID ?? "";
const SIAC_INVOICE = process.env.SIAC_INVOICE_ID ?? "";
projects["siac-app"] = {
  storage: {},
  timeout: 180_000,
  login: {
    url: `${SIAC_LOCAL}/es/login`,
    emailEnv: "SIAC_DEMO_EMAIL",
    passwordEnv: "SIAC_DEMO_PASSWORD",
    successUrl: /\/es\/(dashboard|select-context)/,
  },
  shots: [
    { file: "siac2.png", device: DESKTOP, url: `${SIAC_LOCAL}/es/companies/${SIAC_COMPANY}/billing/invoices` },
    { file: "siac3.png", device: DESKTOP, url: `${SIAC_LOCAL}/es/companies/${SIAC_COMPANY}/billing/invoices/${SIAC_INVOICE}` },
    { file: "siac4.png", device: DESKTOP, url: `${SIAC_LOCAL}/es/companies/${SIAC_COMPANY}/reports` },
    { file: "siac_m2.png", device: MOBILE, url: `${SIAC_LOCAL}/es/companies/${SIAC_COMPANY}/billing/invoices/${SIAC_INVOICE}` },
  ],
};

// Inicia sesión una vez y devuelve el storage state para reutilizarlo en
// todas las capturas del proyecto (evita el rate limit de login).
async function loginState(browser, login, timeout) {
  const email = process.env[login.emailEnv];
  const password = process.env[login.passwordEnv];
  if (!email || !password) {
    throw new Error(`Faltan ${login.emailEnv} / ${login.passwordEnv} en el entorno`);
  }
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  await page.goto(login.url, { waitUntil: "networkidle", timeout });
  await page.locator("#email").fill(email);
  await page.locator("#password").fill(password);
  await page.locator('button[type="submit"]').click();
  await page.waitForURL(login.successUrl, { timeout });
  const state = await ctx.storageState();
  await ctx.close();
  return state;
}

async function capture(browser, project, shot, storageState) {
  const { width, height, ...deviceOpts } = shot.device;
  const ctx = await browser.newContext({
    viewport: { width, height },
    ...deviceOpts,
    ...(storageState ? { storageState } : {}),
  });
  await ctx.addInitScript((entries) => {
    for (const [key, value] of Object.entries(entries)) {
      localStorage.setItem(key, value);
    }
  }, project.storage);

  const page = await ctx.newPage();
  await page.goto(shot.url, { waitUntil: "networkidle", timeout: project.timeout ?? 60_000 });

  // Recorre toda la página para disparar las animaciones whileInView.
  await page.evaluate(async () => {
    const total = document.documentElement.scrollHeight;
    for (let y = 0; y <= total; y += 500) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 120));
    }
    window.scrollTo(0, 0);
  });

  if (shot.anchor) {
    await page.locator(shot.anchor).scrollIntoViewIfNeeded();
  }
  await page.waitForTimeout(1500);

  // Oculta flotantes (WhatsApp, popups, drawers) y conserva solo la barra
  // fija superior de navegación.
  await page.evaluate(() => {
    // Indicador de Next.js en modo dev (entornos locales).
    for (const el of document.querySelectorAll("nextjs-portal")) el.remove();
    for (const el of document.querySelectorAll("body *")) {
      if (getComputedStyle(el).position !== "fixed") continue;
      const rect = el.getBoundingClientRect();
      const isTopBar = rect.top <= 1 && rect.height > 0 && rect.height < 160;
      if (!isTopBar) el.style.setProperty("visibility", "hidden", "important");
    }
  });

  await page.screenshot({
    path: resolve(OUT, shot.file),
    animations: "disabled",
  });
  await ctx.close();
}

const ids = process.argv.slice(2);
// Sin argumentos se capturan los sitios en producción; `siac-app` (local) solo
// cuando se pide explícitamente.
const selected = ids.length > 0 ? ids : Object.keys(projects).filter((id) => id !== "siac-app");

const browser = await chromium.launch();
for (const id of selected) {
  const project = projects[id];
  if (!project) {
    console.error(`Proyecto desconocido: ${id}`);
    process.exitCode = 1;
    continue;
  }
  const state = project.login
    ? await loginState(browser, project.login, project.timeout ?? 60_000)
    : undefined;
  for (const shot of project.shots) {
    console.log(`-> ${id} · ${shot.file}`);
    await capture(browser, project, shot, state);
  }
}
await browser.close();

console.log("done →", OUT);
