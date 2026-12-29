import { defineConfig, devices } from "@playwright/test";

/**
 * The site in the three engines it must look the same in, Chromium, Gecko and WebKit, each at the
 * width of a desktop and of a phone. The pages read the API of the running emulators with their
 * demo content (pnpm dev:backend, pnpm emulators:seed); CI starts both itself.
 *
 * Locally the site of `pnpm dev:site` is reused when it runs; otherwise this starts it.
 */
const baseURL = process.env.E2E_BASE_URL ?? "http://localhost:4321";

/** The viewport of a phone, which Firefox cannot emulate as a device but still renders at. */
const phone = { height: 844, width: 390 };

/**
 * WebKit on Linux, as CI runs it, starts a View Transition but never calls its update, so a theme
 * or a filter changed through one never shows (Safari on macOS runs them): there it asks for less
 * motion, which makes the site change the page at once, without the transition.
 */
const webkitMotion = process.env.CI ? { reducedMotion: "reduce" as const } : {};

export default defineConfig({
  testDir: "e2e",
  // The emulator of the functions answers one request after another: more browsers at once only
  // make the API of a page late, past the five seconds the site waits for it (getJson).
  workers: 4,
  // A failure in CI is retried once and keeps its trace, so a flaky test shows as flaky.
  retries: process.env.CI ? 1 : 0,
  forbidOnly: Boolean(process.env.CI),
  reporter: process.env.CI ? [["github"], ["html", { open: "never" }]] : "list",
  use: {
    baseURL,
    trace: "retain-on-failure",
  },
  projects: [
    { name: "chromium", use: { ...devices["Desktop Chrome"] } },
    { name: "firefox", use: { ...devices["Desktop Firefox"] } },
    { name: "webkit", use: { ...devices["Desktop Safari"], ...webkitMotion } },
    { name: "chromium-phone", use: { ...devices["Pixel 7"] } },
    { name: "firefox-phone", use: { ...devices["Desktop Firefox"], viewport: phone } },
    { name: "webkit-phone", use: { ...devices["iPhone 15"], ...webkitMotion } },
  ],
  webServer: {
    command: process.env.CI ? "pnpm preview" : "pnpm dev",
    reuseExistingServer: !process.env.CI,
    url: `${baseURL}/en`,
  },
});
