import { chromium } from "@playwright/test";

const [oldUrl, newUrl, readyText, count = "9"] = process.argv.slice(2);
const runs = Number(count);
if (!oldUrl || !newUrl || !readyText || !Number.isInteger(runs) || runs < 3) {
  console.error("npm run benchmark -- <old URL> <new URL> <visible product title> [runs >= 3]");
  process.exit(1);
}

const browser = await chromium.launch({ channel: process.env.PLAYWRIGHT_CHANNEL || undefined });
const samples = { old: [], next: [] };
const targets = { old: oldUrl, next: newUrl };

async function sample(url) {
  const context = await browser.newContext({ viewport: { width: 1365, height: 900 }, reducedMotion: "reduce" });
  try {
    const page = await context.newPage();
    const response = await page.goto(url, { waitUntil: "commit" });
    if (!response?.ok()) throw new Error(`Navigation failed for ${url}: ${response?.status()}`);
    await page.getByText(readyText, { exact: true }).first().waitFor({ timeout: 15_000 });
    const productVisibleMs = await page.evaluate(() => performance.now());
    await page.waitForLoadState("load");
    await page.waitForFunction(() => performance.getEntriesByName("first-contentful-paint").length > 0);
    // Let framework hydration downloads settle without relying on networkidle.
    await page.waitForTimeout(500);
    const data = await page.evaluate(() => {
      const navigation = performance.getEntriesByType("navigation")[0];
      const paints = performance.getEntriesByType("paint");
      const scripts = performance.getEntriesByType("resource").filter((entry) =>
        new URL(entry.name).origin === location.origin && new URL(entry.name).pathname.endsWith(".js"));
      return {
        ttfbMs: navigation.responseStart,
        fcpMs: paints.find((entry) => entry.name === "first-contentful-paint")?.startTime ?? null,
        scriptKiB: scripts.reduce((total, entry) => total + entry.encodedBodySize, 0) / 1024,
      };
    });
    return { ...data, productVisibleMs };
  } finally {
    await context.close();
  }
}

function median(values) {
  const sorted = values.filter((value) => value !== null).sort((a, b) => a - b);
  if (!sorted.length) return null;
  const middle = Math.floor(sorted.length / 2);
  const value = sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
  return Number(value.toFixed(1));
}

try {
  await sample(oldUrl);
  await sample(newUrl);
  for (let index = 0; index < runs; index++) {
    for (const target of index % 2 ? ["next", "old"] : ["old", "next"]) {
      samples[target].push(await sample(targets[target]));
    }
  }
  const medians = Object.fromEntries(Object.entries(samples).map(([target, records]) =>
    [target, Object.fromEntries(Object.keys(records[0]).map((key) => [key, median(records.map((record) => record[key]))]))]));
  console.log(JSON.stringify({ playwrightBrowser: browser.version(), targets, runs, medians, samples }, null, 2));
} finally {
  await browser.close();
}
