import { defineConfig, devices } from "@playwright/test";

const PORT = process.env.E2E_PORT ?? "4545";
const baseURL = `http://localhost:${PORT}`;
const isCI = !!process.env.CI;

export default defineConfig({
  testDir: "./tests/e2e",
  fullyParallel: true,
  forbidOnly: isCI,
  retries: isCI ? 1 : 0,
  reporter: isCI ? [["github"], ["list"]] : [["list"]],
  use: {
    baseURL,
    trace: "retain-on-failure",
  },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },
    {
      name: "mobile",
      // En CI solo se instala Chromium: el iPhone 14 se emula con ese motor.
      // En local sigue corriendo en WebKit.
      use: {
        ...devices["iPhone 14"],
        ...(isCI ? { browserName: "chromium" as const } : {}),
      },
    },
  ],
  webServer: {
    // En CI se prueba el build de producción (el workflow corre `npm run build`
    // antes); en local, el dev server.
    command: isCI
      ? `npx next start --port ${PORT}`
      : `npx next dev --port ${PORT}`,
    url: baseURL,
    reuseExistingServer: !isCI,
    stdout: "ignore",
    stderr: "pipe",
    timeout: 120_000,
  },
});
