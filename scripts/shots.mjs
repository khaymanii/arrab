import { mkdir } from "node:fs/promises";
import path from "node:path";
import { chromium } from "playwright-core";

const chrome =
  process.env.CHROME_PATH ||
  "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const base = process.env.BASE_URL || "http://localhost:3001";
const outDir = process.env.OUT_DIR || path.join(process.cwd(), ".shots");

const routes = process.argv.slice(2);
if (routes.length === 0) {
  console.error("Usage: node scripts/shots.mjs / /technology /fashion");
  process.exit(1);
}

await mkdir(outDir, { recursive: true });

const browser = await chromium.launch({
  executablePath: chrome,
  headless: true,
});

const viewports = [
  { name: "desktop", width: 1440, height: 1000 },
  { name: "mobile", width: 390, height: 844 },
];

for (const route of routes) {
  for (const viewport of viewports) {
    const page = await browser.newPage({
      viewport: { width: viewport.width, height: viewport.height },
      deviceScaleFactor: 1,
    });
    const url = `${base}${route}`;
    try {
      if ((route.startsWith("/admin") || route.startsWith("/preview")) && route !== "/admin/login") {
        const response = await page.request.post(`${base}/api/admin/login`, {
          data: { password: process.env.ADMIN_PASSWORD || "arrab-studio" },
        });
        if (!response.ok()) {
          console.error(`admin login failed for ${route}: ${response.status()}`);
        }
      }
      await page.goto(url, { waitUntil: "networkidle", timeout: 90000 });
      await page.evaluate(() => document.fonts.ready);
      await page.screenshot({
        path: path.join(
          outDir,
          `${route === "/" ? "home" : route.replaceAll("/", "-").replace(/^-/, "")}-${viewport.name}.png`,
        ),
        fullPage: true,
      });
      console.log(`captured ${url} (${viewport.name})`);
    } catch (error) {
      console.error(`failed ${url} (${viewport.name}):`, error.message);
    }
    await page.close();
  }
}

await browser.close();
