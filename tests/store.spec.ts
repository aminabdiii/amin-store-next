import { expect, test, type Page } from "@playwright/test";

const fixture = "http://127.0.0.1:4311/api/v1";
const password = "valid-password-123";

async function login(page: Page, username: "customer" | "admin") {
  await page.getByRole("textbox", { name: "Email address" }).fill(`${username}@example.test`);
  await page.getByLabel("Password", { exact: true }).fill(password);
  await page.getByRole("button", { name: "Log In", exact: true }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.getByRole("dialog").getByRole("button", { name: "thats great!" }).click();
}

test("renders catalog, product, article and metadata without JavaScript", async ({ browser, baseURL, request }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, baseURL });
  const page = await context.newPage();
  await page.goto("/home");
  await expect(page.getByRole("heading", { name: /welcome to amin store/i })).toBeVisible();
  await expect(page.getByRole("link", { name: /Studio Headphones/ }).first()).toBeVisible();

  await page.goto("/products?s=studio&discount-products=true");
  await expect(page.getByRole("heading", { name: "Products" })).toBeVisible();
  await expect(page.getByRole("link", { name: /Studio Headphones/ })).toHaveCount(1);
  await expect(page.locator("meta[name=robots]")).toHaveAttribute("content", /noindex/);
  await page.goto("/products/1");
  await expect(page.getByRole("heading", { name: "Studio Headphones" })).toBeVisible();
  await expect(page).toHaveTitle("Studio Headphones | AMiN STORE");
  await expect(page.locator("link[rel=canonical]")).toHaveAttribute("href", `${baseURL}/products/1`);
  await page.goto("/articles/1");
  await expect(page.getByText("Find your fit.")).toBeVisible();
  await expect(page).toHaveTitle("Choosing headphones | AMiN STORE");
  await context.close();

  const product = await request.get("/products/99999");
  expect(product.status()).toBe(404);
  const article = await request.get("/articles/99999");
  expect(article.status()).toBe(404);
  const legacy = await request.get("/DetailsProduct?productId=1&s=studio", { maxRedirects: 0 });
  expect(legacy.status()).toBe(308);
  expect(legacy.headers().location).toBe("/products/1?s=studio");
  const category = await request.get("/products/audio?sort=cheapest", { maxRedirects: 0 });
  expect(category.headers().location).toBe("/products/category/audio?sort=cheapest");
  await expect(await request.get("/sitemap.xml")).toBeOK();
});

test("supports URL filters and keyboard-driven navigation on mobile", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/home");
  const menu = page.getByRole("button", { name: "Store menu" });
  await menu.focus();
  await menu.press("Enter");
  await expect(menu).toHaveAttribute("aria-expanded", "true");
  await page.getByRole("link", { name: "Products", exact: true }).click();
  await expect(page).toHaveURL(/\/products$/);
  await page.getByRole("textbox", { name: "Search products" }).fill("Studio");
  await page.getByRole("button", { name: "Search", exact: true }).click();
  await expect(page).toHaveURL(/\?s=Studio/);
  await expect(page.getByRole("link", { name: /Studio Headphones/ })).toBeVisible();
  await expect(page.getByRole("link", { name: /Desk Accessory/ })).toHaveCount(0);
  expect(await page.locator("body").evaluate((body) => body.scrollWidth)).toBeLessThanOrEqual(390);
});

test("returns after login, selects a sellable variant and places an order", async ({ page, context }) => {
  await page.goto("/products/1");
  await page.getByRole("link", { name: "First log in" }).click();
  await expect(page).toHaveURL(/returnTo=%2Fproducts%2F1/);
  const loginResponse = page.waitForResponse((response) => response.url().endsWith("/auth/login"));
  await login(page, "customer");
  const loginBody = await (await loginResponse).json();
  expect(loginBody).toMatchObject({ user: { username: "customer" } });
  expect(loginBody).not.toHaveProperty("accessToken");
  expect(loginBody).not.toHaveProperty("refreshToken");
  expect((await context.cookies()).find(({ name }) => name === "amin_refresh")?.httpOnly).toBe(true);
  await expect(page).toHaveURL(/\/products\/1$/);

  await page.getByRole("combobox", { name: "color" }).click();
  await page.getByRole("option", { name: "White" }).click();
  await expect(page.getByText("This option is out of stock.")).toBeVisible();
  await expect(page.getByRole("button", { name: "Add to cart" })).toBeDisabled();
  await page.getByRole("combobox", { name: "color" }).click();
  await page.getByRole("option", { name: "Black" }).click();
  await page.getByRole("button", { name: "Add to cart" }).click();
  await page.getByRole("link", { name: "Shopping cart" }).click();
  await expect(page.getByText(/Line total:.*44\.96/)).toBeVisible();

  const checkout = page.waitForRequest((request) => request.method() === "POST" && request.url().endsWith("/orders"));
  await page.getByRole("button", { name: "Complete Purchase" }).click();
  expect((await checkout).headers()["idempotency-key"]).toMatch(/^[a-z0-9-]{36}$/);
  await expect(page).toHaveURL(/\/userPanel\/purchases$/);
  await expect(page.getByRole("link", { name: /Studio Headphones/ })).toBeVisible();

  await page.goto("/userPanel/users");
  await expect(page).toHaveURL(/\/userPanel\/accountDetails$/);
  expect((await page.request.get("/api/store/admin/users")).status()).toBe(403);
  const wrongPassword = await page.request.post("/api/store/auth/password", {
    headers: { origin: new URL(page.url()).origin }, data: { currentPassword: "wrong", password },
  });
  expect((await wrongPassword.json()).code).toBe("INVALID_PASSWORD");
  expect((await page.request.post("/api/store/cart/items", {
    headers: { origin: "https://example.test" }, data: { variantId: 41, quantity: 1 },
  })).status()).toBe(403);
});

test("serializes rotation across browser tabs and clears both cookies on logout", async ({ page, context, request }) => {
  await page.goto("/login");
  await login(page, "customer");
  await expect(page).toHaveURL(/\/home$/);
  const before = (await (await request.get(`${fixture}/__test/state`)).json()).rotateCount;
  await context.clearCookies({ name: "amin_access" });
  const second = await context.newPage();
  await Promise.all([page.goto("/userPanel/accountDetails"), second.goto("/userPanel/accountDetails")]);
  await expect(page.getByRole("heading", { name: /welcome/i })).toBeVisible();
  await expect(second.getByRole("heading", { name: /welcome/i })).toBeVisible();
  expect((await (await request.get(`${fixture}/__test/state`)).json()).rotateCount).toBe(before + 1);

  await page.getByRole("button", { name: "Logout", exact: true }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Log out" }).click();
  await expect(page).toHaveURL(/\/home$/);
  expect((await context.cookies()).filter(({ name }) => /^amin_/.test(name))).toEqual([]);
  await expect(second).toHaveURL(/\/login\?returnTo=/);
});

test("shows recoverable product outages", async ({ page, request }) => {
  await request.post(`${fixture}/__test/outage`, { data: { active: true } });
  try {
    await page.goto("/products/1");
    await expect(page.locator("main").getByRole("alert")).toContainText("couldn't load this content");
  } finally {
    await request.post(`${fixture}/__test/outage`, { data: { active: false } });
  }
  await page.getByRole("button", { name: "Try again" }).click();
  await expect(page.getByRole("heading", { name: "Studio Headphones" })).toBeVisible();
});

test("allows admins into the panel and invalidates article cache after editing", async ({ page, request, baseURL }) => {
  await page.goto("/login?returnTo=%2FuserPanel%2Fusers");
  await login(page, "admin");
  await expect(page).toHaveURL(/\/userPanel\/users$/);
  await expect(page.getByText("Fixture customer")).toBeVisible();
  const target = "/articles/2";
  const updated = `Updated listening guide ${Date.now()}.`;
  const previous = await request.get(target);
  await expect(previous).toBeOK();
  expect(await previous.text()).not.toContain(updated);
  const response = await page.request.patch("/api/store/admin/articles/2", {
    headers: { origin: baseURL! },
    data: { content: `<p>${updated}</p>` },
  });
  await expect(response).toBeOK();
  await page.goto(target);
  await expect(page.getByText(updated)).toBeVisible();
});
