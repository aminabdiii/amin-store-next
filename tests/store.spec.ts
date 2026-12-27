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
  await expect(page.locator("link[rel=alternate][hreflang=fa]")).toHaveAttribute("href", `${baseURL}/fa/products/1`);
  await page.getByRole("link", { name: "فارسی", exact: true }).click();
  await expect(page.locator("html")).toHaveAttribute("lang", "fa");
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
  await expect(page.locator("body")).toHaveCSS("font-family", /vazirmatn/i);
  expect(await page.evaluate(async () => {
    await document.fonts.ready;
    return [...document.fonts].some((font) => /vazirmatn/i.test(font.family) && font.status === "loaded");
  })).toBe(true);
  await expect(page.getByRole("heading", { name: "Studio Headphones" })).toBeVisible();
  await expect(page.getByText("۴۴٫۹۶ دلار", { exact: true })).toBeVisible();
  await expect(page.locator("link[rel=canonical]")).toHaveAttribute("href", `${baseURL}/fa/products/1`);
  await expect(page.locator("link[rel=alternate][hreflang=en]")).toHaveAttribute("href", `${baseURL}/products/1`);
  await page.goto("/articles/1");
  await expect(page.getByText("Find your fit.")).toBeVisible();
  await expect(page).toHaveTitle("Choosing headphones | AMiN STORE");
  await context.close();

  const product = await request.get("/products/99999");
  expect(product.status()).toBe(404);
  const persianProduct = await request.get("/fa/products/99999");
  expect(persianProduct.status()).toBe(404);
  expect(await persianProduct.text()).toContain("صفحه پیدا نشد");
  const article = await request.get("/articles/99999");
  expect(article.status()).toBe(404);
  const legacy = await request.get("/DetailsProduct?productId=1&s=studio", { maxRedirects: 0 });
  expect(legacy.status()).toBe(308);
  expect(legacy.headers().location).toBe("/products/1?s=studio");
  const category = await request.get("/products/audio?sort=cheapest", { maxRedirects: 0 });
  expect(category.headers().location).toBe("/products/category/audio?sort=cheapest");
  const missing = await request.get("/missing-store-page");
  expect(missing.status()).toBe(404);
  expect(await missing.text()).toContain("page not found");
  const sitemap = await request.get("/sitemap.xml");
  await expect(sitemap).toBeOK();
  expect(await sitemap.text()).toContain(`<loc>${baseURL}/fa/products</loc>`);
  expect(await sitemap.text()).toContain(`<loc>${baseURL}/fa/products/1</loc>`);
});

test("switches the catalog language without losing the category or active filters", async ({ page, baseURL }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/fa/products");
  await expect(page.getByRole("heading", { name: "محصولات", exact: true })).toBeVisible();
  await page.getByRole("button", { name: "منوی فروشگاه" }).click();
  await page.getByRole("button", { name: "دسته‌بندی‌ها" }).click();
  await page.getByRole("link", { name: "Audio" }).click();
  await expect(page).toHaveURL(/\/fa\/products\/category\/audio$/);

  await page.getByRole("button", { name: "فیلترها", exact: true }).click();
  const filters = page.getByRole("dialog", { name: "فیلترها" });
  await filters.getByRole("checkbox", { name: "محصولات موجود" }).check();
  await filters.getByRole("textbox", { name: "حداقل قیمت" }).fill("۴۴٫۹۶");
  await filters.getByRole("textbox", { name: "حداکثر قیمت" }).fill("٤٤٫٩٦");
  await filters.getByRole("button", { name: "اعمال قیمت" }).click();
  await filters.getByRole("button", { name: "بستن فیلترها" }).click();
  await expect(page.locator("html")).toHaveAttribute("lang", "fa");
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
  await expect(page.locator("link[rel=canonical]")).toHaveAttribute("href", `${baseURL}/fa/products/category/audio`);
  const results = page.getByRole("region", { name: "نتایج محصولات" });
  await expect(results.getByText("۱ محصول", { exact: true })).toBeVisible();
  await expect(results.getByText("۴۴٫۹۶ دلار", { exact: true })).toBeVisible();
  const filtered = new URL(page.url());
  expect(filtered.searchParams.get("min-price")).toBe("44.96");
  expect(filtered.searchParams.get("max-price")).toBe("44.96");
  expect(filtered.searchParams.get("available-products")).toBe("true");

  await page.getByRole("link", { name: "English", exact: true }).click();
  await expect(page).toHaveURL(`${baseURL}/products/category/audio${filtered.search}`);
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(page.locator("html")).toHaveAttribute("dir", "ltr");
  await expect(page.locator("body")).toHaveCSS("font-family", /montserrat/i);
  await expect(page.locator("link[hreflang=fa][rel=alternate]")).toHaveAttribute("href", `${baseURL}/fa/products/category/audio`);
  await expect(page.getByRole("region", { name: "Product results" }).getByText("1 product", { exact: true })).toBeVisible();
  await page.getByRole("link", { name: "فارسی", exact: true }).click();
  await expect(page).toHaveURL(filtered.href);
  await expect(results.getByRole("link", { name: /Studio Headphones/ })).toBeVisible();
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
  const search = page.getByRole("searchbox", { name: "Search products" });
  const searches: string[] = [];
  page.on("request", (request) => {
    const url = new URL(request.url());
    if (url.pathname === "/products" && url.searchParams.has("s")) {
      searches.push(url.searchParams.get("s")!);
    }
  });
  await search.pressSequentially("Studio", { delay: 40 });
  await expect(page).toHaveURL(/\?s=Studio/);
  expect(searches).toEqual(["Studio"]);
  await expect(search).toBeFocused();
  await expect(search).toHaveCSS("outline-style", "none");
  await expect(page.getByRole("search")).toHaveCSS("border-color", "rgb(97, 89, 112)");
  await expect(page.getByRole("link", { name: /Studio Headphones/ })).toBeVisible();
  await expect(page.getByRole("link", { name: /Desk Accessory/ })).toHaveCount(0);
  expect(await page.locator("body").evaluate((body) => body.scrollWidth)).toBeLessThanOrEqual(390);
  await search.fill("Unsubmitted draft");
  await page.goBack();
  await expect(page).toHaveURL(/\/products$/);
  await expect(search).toHaveValue("");
  await page.waitForTimeout(425); // Back must also cancel the debounce from the page being left.
  expect(searches).toEqual(["Studio"]);
});

test("keeps the latest filters and search while an earlier catalog response is slow", async ({ page }) => {
  await page.goto("/products/category/audio?available-products=true");
  const results = page.getByRole("region", { name: "Product results" });
  await expect(results.getByRole("link", { name: /Studio Headphones/ })).toBeVisible();
  await expect(results.getByRole("link", { name: /Desk Accessory 10/ })).toHaveCount(0);
  const search = page.getByRole("searchbox", { name: "Search products" });

  const slowRequest = page.waitForRequest((request) => new URL(request.url()).searchParams.get("s") === "desk");
  await search.fill("desk");
  await slowRequest;
  await expect(results).toHaveAttribute("aria-busy", "true");
  await expect(results.getByRole("status")).toHaveText("Loading products…");
  await expect(results.getByRole("link", { name: /Studio Headphones/ })).toBeHidden();
  await expect(search).toBeFocused();
  await expect(page.getByRole("combobox", { name: "Sort by" })).toBeEnabled();
  const discount = page.getByRole("checkbox", { name: "Discount products" });
  await expect(discount).toBeVisible();
  await discount.check();
  await search.fill("Studio");
  await expect(page).toHaveURL(/\/products\/category\/audio\?available-products=true&.*s=Studio/);
  expect(new URL(page.url()).searchParams.get("discount-products")).toBe("true");
  await expect(results).toHaveAttribute("aria-busy", "false");
  await expect(results.getByRole("status")).toHaveCount(0);
  await expect(results.getByRole("link", { name: /Studio Headphones/ })).toBeVisible();
  await expect(results.getByRole("link", { name: /Desk Accessory/ })).toHaveCount(0);

  await page.getByRole("button", { name: "Clear search", exact: true }).click();
  await expect(page).toHaveURL(/\?available-products=true&discount-products=true$/);
  await expect(search).toBeFocused();
  await page.getByRole("button", { name: "Remove filter: Discount products" }).click();
  await expect(page).toHaveURL(/\?available-products=true$/);
  await expect(results.getByRole("link", { name: /Desk Accessory 1\b/ })).toBeVisible();
  await expect(results.getByText("10 products", { exact: true })).toBeVisible();
});

test("supports Persian composition and keyboard controls in the dark RTL catalog", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("/products?presale=false");
  await page.locator("html").evaluate((html) => html.setAttribute("dir", "rtl"));
  const search = page.getByRole("searchbox", { name: "Search products" });
  await expect(search).toHaveCSS("color-scheme", "dark");
  await expect(page.getByRole("button", { name: "Remove filter: Products outside pre-sale" })).toBeVisible();
  await search.dispatchEvent("compositionstart");
  await search.fill("هدفون");
  await page.waitForTimeout(425); // Composition must outlast the debounce without applying its draft.
  await expect(page).toHaveURL(/\?presale=false$/);
  await search.dispatchEvent("compositionend");
  await expect.poll(() => new URL(page.url()).searchParams.get("s")).toBe("هدفون");
  await expect(search).toHaveCSS("direction", "rtl");
  await expect(page.getByRole("heading", { name: "No products found" })).toBeVisible();

  const filters = page.getByRole("button", { name: "Filters", exact: true });
  await filters.focus();
  await filters.press("Enter");
  const dialog = page.getByRole("dialog", { name: "Filters" });
  await expect(dialog.getByRole("button", { name: "Close filters" })).toBeFocused();
  const available = dialog.getByRole("checkbox", { name: "Available products" });
  await available.focus();
  await available.press("Space");
  await expect.poll(() => new URL(page.url()).searchParams.get("available-products")).toBe("true");
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(filters).toBeFocused();

  const sort = page.getByRole("combobox", { name: "Sort by" });
  await sort.focus();
  await sort.press("Home");
  await sort.press("ArrowDown");
  await expect.poll(() => new URL(page.url()).searchParams.get("sort")).toBe("default");
  expect(new URL(page.url()).searchParams.get("s")).toBe("هدفون");
  await page.getByRole("button", { name: "Clear filters", exact: true }).click();
  await expect.poll(() => new URL(page.url()).searchParams.has("presale")).toBe(false);
  await expect.poll(() => new URL(page.url()).searchParams.has("available-products")).toBe(false);
  await expect(page.getByRole("link", { name: /هدفون استودیو/ })).toBeVisible();
});

test("applies the payable price range on mobile and preserves it across pages and Back", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/products/category/audio?available-products=true&min-price=25&max-price=44.96");
  const results = page.getByRole("region", { name: "Product results" });
  await expect(results.getByText("10 products", { exact: true })).toBeVisible();
  await expect(results.getByRole("link", { name: /Studio Headphones/ })).toBeVisible();
  const nextPage = page.waitForRequest((request) => {
    const url = new URL(request.url());
    return url.pathname === "/api/store/products" && url.searchParams.get("page") === "2";
  });
  await results.getByRole("button", { name: "Load more" }).scrollIntoViewIfNeeded();
  const query = new URL((await nextPage).url()).searchParams;
  expect(query.get("minPrice")).toBe("25");
  expect(query.get("maxPrice")).toBe("44.96");
  expect(query.get("available")).toBe("true");
  await expect(results.getByRole("link", { name: /هدفون استودیو/ })).toBeVisible();
  await expect(results.getByRole("link", { name: /Desk Accessory 10\b/ })).toHaveCount(0);

  await page.getByRole("button", { name: "Filters", exact: true }).click();
  const dialog = page.getByRole("dialog", { name: "Filters" });
  const minimum = dialog.getByRole("textbox", { name: "Minimum price" });
  await expect(dialog.getByRole("textbox", { name: "Maximum price" })).toHaveValue("44.96");
  await expect(minimum).toHaveValue("25");
  await minimum.fill("45");
  await minimum.press("Enter");
  await expect(dialog.getByRole("alert")).toBeVisible();
  await expect(page).toHaveURL(/min-price=25/);

  await minimum.fill("44.96");
  await minimum.press("Enter");
  await expect(page).toHaveURL(/min-price=44\.96/);
  await dialog.getByRole("button", { name: "Close filters" }).click();
  await expect(results.getByText("1 product", { exact: true })).toBeVisible();
  await expect(results.getByRole("link", { name: /Studio Headphones/ })).toBeVisible();
  await page.goBack();
  await expect(page).toHaveURL(/min-price=25/);
  await expect(results.getByText("10 products", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: /Remove price filter/ }).click();
  await expect(page).toHaveURL(/\?available-products=true$/);
});

test("keeps catalog controls available after an outage", async ({ page, request }) => {
  await request.post(`${fixture}/__test/outage`, { data: { active: true } });
  try {
    await page.goto("/products?s=Studio");
    await expect(page.getByRole("searchbox", { name: "Search products" })).toHaveValue("Studio");
    await expect(page.getByRole("region", { name: "Product results" }).getByRole("alert")).toBeVisible();
  } finally {
    await request.post(`${fixture}/__test/outage`, { data: { active: false } });
  }
  await page.getByRole("button", { name: "Try again" }).click();
  await expect(page.getByRole("link", { name: /Studio Headphones/ })).toBeVisible();
});

test("filters by payable price, returns after login and places an order for a sellable variant", async ({ page, context }) => {
  await page.goto("/products?available-products=true");
  await page.getByRole("textbox", { name: "Minimum price" }).fill("44.96");
  await page.getByRole("textbox", { name: "Maximum price" }).fill("44.96");
  await page.getByRole("button", { name: "Apply price" }).click();
  await expect(page).toHaveURL(/min-price=44\.96.*max-price=44\.96/);
  const results = page.getByRole("region", { name: "Product results" });
  await expect(results.getByText("1 product", { exact: true })).toBeVisible();
  await results.getByRole("link", { name: /Studio Headphones/ }).click();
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

  const checkout = page.waitForResponse((response) => response.request().method() === "POST" && response.url().endsWith("/orders"));
  await page.getByRole("button", { name: "Complete Purchase" }).click();
  const orderResponse = await checkout;
  expect(orderResponse.status()).toBe(201);
  expect(orderResponse.request().headers()["idempotency-key"]).toMatch(/^[a-z0-9-]{36}$/);
  expect(await orderResponse.json()).toMatchObject({ total: "44.96", status: "PLACED" });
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

test("keeps the filtered catalog, variant and purchase in the selected language", async ({ page, baseURL }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const catalog = "/fa/products/category/audio?min-price=44.96&max-price=44.96&available-products=true";
  await page.goto(catalog);
  const product = page.getByRole("region", { name: "نتایج محصولات" })
    .getByRole("link", { name: /Studio Headphones/ });
  await product.click();
  await expect(page).toHaveURL(/\/fa\/products\/1$/);
  await page.goBack();
  await expect(page).toHaveURL(`${baseURL}${catalog}`);
  await expect(product).toBeVisible();
  await product.click();

  const color = page.getByRole("combobox", { name: "color" });
  await expect(color).toHaveCSS("font-family", /vazirmatn/i);
  await color.click();
  const white = page.getByRole("option", { name: "White" });
  await expect(white).toHaveCSS("font-family", /vazirmatn/i);
  await white.click();
  await expect(page.getByText("این گزینه موجود نیست.")).toBeVisible();
  await page.getByRole("link", { name: "English", exact: true }).click();
  await expect(page).toHaveURL(/\/products\/1\?option-1=White$/);
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(page.getByText("This option is out of stock.")).toBeVisible();
  await page.getByRole("link", { name: "فارسی", exact: true }).click();
  await expect(page).toHaveURL(/\/fa\/products\/1\?option-1=White$/);

  await page.getByRole("link", { name: "ابتدا وارد شوید" }).click();
  await expect(page).toHaveURL(/\/fa\/login\?returnTo=%2Ffa%2Fproducts%2F1%3Foption-1%3DWhite$/);
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
  await page.getByRole("textbox", { name: "نشانی ایمیل" }).fill("customer@example.test");
  await page.getByLabel("رمز عبور", { exact: true }).fill(password);
  const loginButton = page.getByRole("button", { name: "ورود", exact: true });
  await expect(loginButton).toHaveCSS("font-family", /vazirmatn/i);
  await loginButton.click();
  const dialog = page.getByRole("dialog");
  await expect(dialog.getByRole("heading")).toHaveCSS("font-family", /vazirmatn/i);
  await dialog.getByRole("button", { name: "باشه" }).click();
  await expect(page).toHaveURL(/\/fa\/products\/1\?option-1=White$/);
  const add = page.getByRole("button", { name: "افزودن به سبد" });
  await expect(add).toBeDisabled();
  await color.click();
  await page.getByRole("option", { name: "Black" }).click();
  const addRequest = page.waitForRequest((request) => request.method() === "POST" && request.url().endsWith("/cart/items"));
  await add.click();
  expect((await addRequest).postDataJSON()).toEqual({ variantId: 41, quantity: 1 });
  await expect(page.getByText("به سبد خرید اضافه شد.")).toHaveCSS("font-family", /vazirmatn/i);
  await expect(page.getByRole("button", { name: "افزایش تعداد" })).toBeVisible();
  await page.getByRole("link", { name: "سبد خرید", exact: true }).click();
  await expect(page).toHaveURL(/\/fa\/cart$/);
  await expect(page.getByText("جمع محصول: ۴۴٫۹۶ دلار")).toBeVisible();
  await page.getByRole("link", { name: "English", exact: true }).click();
  await expect(page).toHaveURL(/\/cart$/);
  await expect(page.getByText("Line total: 44.96 USD")).toBeVisible();
  await page.getByRole("link", { name: "فارسی", exact: true }).click();
  await expect(page).toHaveURL(/\/fa\/cart$/);

  const checkout = page.waitForResponse((response) => response.request().method() === "POST" && response.url().endsWith("/orders"));
  await page.getByRole("button", { name: "ثبت سفارش", exact: true }).click();
  const orderResponse = await checkout;
  expect(orderResponse.status()).toBe(201);
  const order = await orderResponse.json();
  expect(order).toMatchObject({
    total: "44.96", status: "PLACED", items: [{ variantId: 41, quantity: 1 }],
  });
  await expect(page).toHaveURL(/\/fa\/userPanel\/purchases$/);
  await page.reload();
  await expect(page.getByRole("heading", { name: "سوابق خرید" })).toBeVisible();
  const orderCard = page.locator("main section").filter({ hasText: `شمارهٔ سفارش: ${order.id.toLocaleString("fa")}` });
  await expect(orderCard.getByText("۴۴٫۹۶ دلار", { exact: true })).toBeVisible();
  await expect(orderCard.getByRole("link", { name: /Studio Headphones/ })).toHaveAttribute("href", "/fa/products/1");
  await page.getByRole("link", { name: "English", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Purchase history" })).toBeVisible();
  await expect(page.getByText("44.96 USD", { exact: true }).first()).toBeVisible();
  await page.goto("/fa/cart");
  await expect(page.getByRole("heading", { name: "سبد خرید شما خالی است" })).toBeVisible();
  await page.getByRole("link", { name: "سوابق خرید", exact: true }).click();
  await expect(page).toHaveURL(/\/fa\/userPanel\/purchases$/);
  await expect(orderCard.getByText("۴۴٫۹۶ دلار", { exact: true })).toBeVisible();
});

test("guards Persian cart and order history and returns to the cart after registration", async ({ page, baseURL }) => {
  await page.goto("/fa/userPanel/purchases");
  await expect(page).toHaveURL(/\/fa\/login\?returnTo=%2Ffa%2FuserPanel%2Fpurchases$/);
  await page.goto("/fa/cart");
  await expect(page).toHaveURL(/\/fa\/login\?returnTo=%2Ffa%2Fcart$/);
  await page.getByRole("link", { name: "ساخت حساب کاربری" }).click();
  await expect(page).toHaveURL(/\/fa\/sign-in\?returnTo=%2Ffa%2Fcart$/);
  await page.getByRole("link", { name: "حساب کاربری دارم" }).click();
  await expect(page).toHaveURL(/\/fa\/login\?returnTo=%2Ffa%2Fcart$/);
  await page.getByRole("link", { name: "ساخت حساب کاربری" }).click();
  const username = `persian-${Date.now()}`;
  await page.getByRole("textbox", { name: "نام و نام خانوادگی" }).fill("Persian Customer");
  await page.getByRole("textbox", { name: "نام کاربری" }).fill(username);
  await page.getByRole("textbox", { name: "نشانی ایمیل" }).fill(`${username}@example.test`);
  await page.getByLabel("رمز عبور", { exact: true }).fill(password);
  await page.getByLabel("تکرار رمز عبور", { exact: true }).fill(password);
  await page.getByRole("button", { name: "ثبت‌نام", exact: true }).click();
  await page.getByRole("dialog").getByRole("button", { name: "باشه" }).click();
  await expect(page).toHaveURL(`${baseURL}/fa/cart`);
  await expect(page.getByRole("heading", { name: "سبد خرید شما خالی است" })).toBeVisible();
  await page.goto("/fa/login?returnTo=%2Ffa%2Fsign-in");
  await expect(page).toHaveURL(`${baseURL}/fa/products`);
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
