import { expect, test, type Page } from "@playwright/test";

const fixture = "http://127.0.0.1:4311/api/v1";
const password = process.env.STORE_TEST_PASSWORD!;

async function login(page: Page, username: "customer" | "admin") {
  await page.getByRole("textbox", { name: "Email address" }).fill(`${username}@example.test`);
  await page.getByLabel("Password", { exact: true }).fill(password);
  await page.getByRole("button", { name: "Log In", exact: true }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.getByRole("dialog").getByRole("button", { name: "Continue" }).click();
}

test("renders catalog, product, article and metadata without JavaScript", async ({
  browser,
  baseURL,
  request,
}) => {
  const context = await browser.newContext({ javaScriptEnabled: false, baseURL });
  const page = await context.newPage();
  await page.goto("/home");
  await expect(page.getByRole("heading", { name: /sound you\s*can feel/i })).toBeVisible();
  await expect(page.getByRole("link", { name: /Studio Headphones/ }).first()).toBeVisible();

  await page.goto("/products?s=studio&discount-products=true");
  await expect(page.getByRole("heading", { name: "Products" })).toBeVisible();
  await expect(page.getByRole("link", { name: /Studio Headphones/ })).toHaveCount(1);
  await expect(page.locator("meta[name=robots]")).toHaveAttribute("content", /noindex/);
  await page.goto("/products/1");
  await expect(page.getByRole("heading", { name: "Studio Headphones" })).toBeVisible();
  await expect(page).toHaveTitle("Studio Headphones | AMiN STORE");
  await expect(page.locator("link[rel=canonical]")).toHaveAttribute("href", `${baseURL}/products/1`);
  await expect(page.locator("link[rel=alternate][hreflang=fa]")).toHaveAttribute(
    "href",
    `${baseURL}/fa/products/1`,
  );
  await page.getByRole("link", { name: "فارسی", exact: true }).click();
  await expect(page.locator("html")).toHaveAttribute("lang", "fa");
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
  await expect(page.locator("body")).toHaveCSS("font-family", /vazirmatn/i);
  expect(
    await page.evaluate(async () => {
      await document.fonts.ready;
      return [...document.fonts].some((font) => /vazirmatn/i.test(font.family) && font.status === "loaded");
    }),
  ).toBe(true);
  await expect(page.getByRole("heading", { name: "Studio Headphones" })).toBeVisible();
  await expect(page.getByText("۴۴٫۹۶ دلار", { exact: true })).toBeVisible();
  await expect(page.locator("link[rel=canonical]")).toHaveAttribute("href", `${baseURL}/fa/products/1`);
  await expect(page.locator("link[rel=alternate][hreflang=en]")).toHaveAttribute(
    "href",
    `${baseURL}/products/1`,
  );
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

test("switches the catalog language without losing the category or active filters", async ({
  page,
  baseURL,
}) => {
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
  await expect(filters.getByRole("textbox", { name: "حداقل قیمت" })).toHaveValue("۴۴٫۹۶");
  await expect(filters.getByRole("textbox", { name: "حداکثر قیمت" })).toHaveCSS("text-align", "right");
  await filters.getByRole("button", { name: "بستن فیلترها" }).click();
  await expect(page.locator("html")).toHaveAttribute("lang", "fa");
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
  await expect(page.locator("link[rel=canonical]")).toHaveAttribute(
    "href",
    `${baseURL}/fa/products/category/audio`,
  );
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
  await expect(page.locator("link[hreflang=fa][rel=alternate]")).toHaveAttribute(
    "href",
    `${baseURL}/fa/products/category/audio`,
  );
  await expect(
    page.getByRole("region", { name: "Product results" }).getByText("1 product", { exact: true }),
  ).toBeVisible();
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
  await page
    .getByRole("dialog", { name: "Store menu" })
    .getByRole("link", { name: "Products", exact: true })
    .click();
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
  await expect(page.getByRole("search")).toHaveCSS("border-color", "rgb(21, 86, 170)");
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

  const slowRequest = page.waitForRequest(
    (request) => new URL(request.url()).searchParams.get("s") === "desk",
  );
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

test("filters by payable price, returns after login and places an order for a sellable variant", async ({
  page,
  context,
}) => {
  await page.goto("/products?available-products=true");
  await page.getByRole("textbox", { name: "Minimum price" }).fill("44.96");
  await page.getByRole("textbox", { name: "Maximum price" }).fill("44.96");
  await page.getByRole("button", { name: "Apply price" }).click();
  await expect(page).toHaveURL(/min-price=44\.96.*max-price=44\.96/);
  const results = page.getByRole("region", { name: "Product results" });
  await expect(results.getByText("1 product", { exact: true })).toBeVisible();
  await results.getByRole("link", { name: /Studio Headphones/ }).click();
  await page.goto("/login?returnTo=%2Fproducts%2F1");
  await expect(page).toHaveURL(/returnTo=%2Fproducts%2F1/);
  const loginResponse = page.waitForResponse((response) => response.url().endsWith("/auth/login"));
  await login(page, "customer");
  const loginBody = await (await loginResponse).json();
  expect(loginBody).toMatchObject({ user: { username: "customer" } });
  expect(loginBody).not.toHaveProperty("accessToken");
  expect(loginBody).not.toHaveProperty("refreshToken");
  expect((await context.cookies()).find(({ name }) => name === "amin_refresh")?.httpOnly).toBe(true);
  await expect(page).toHaveURL(/\/products\/1$/);

  await page.getByRole("combobox", { name: "color" }).selectOption("White");
  await expect(page.getByText("This option is out of stock.")).toBeVisible();
  await expect(page.getByRole("button", { name: "Add to cart" })).toBeDisabled();
  await page.getByRole("combobox", { name: "color" }).selectOption("Black");
  await page.getByRole("button", { name: "Add to cart" }).click();
  await page.getByRole("link", { name: "Shopping cart" }).click();
  await expect(page.getByText(/Line total:.*44\.96/)).toBeVisible();

  const checkout = page.waitForResponse(
    (response) => response.request().method() === "POST" && response.url().endsWith("/orders"),
  );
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
    headers: { origin: new URL(page.url()).origin },
    data: { currentPassword: "wrong", password },
  });
  expect((await wrongPassword.json()).code).toBe("INVALID_PASSWORD");
  expect(
    (
      await page.request.post("/api/store/cart/items", {
        headers: { origin: "https://example.test" },
        data: { variantId: 41, quantity: 1 },
      })
    ).status(),
  ).toBe(403);
});

test("keeps the filtered catalog, variant and purchase in the selected language", async ({
  page,
  baseURL,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const catalog = "/fa/products/category/audio?min-price=44.96&max-price=44.96&available-products=true";
  await page.goto(catalog);
  const product = page
    .getByRole("region", { name: "نتایج محصولات" })
    .getByRole("link", { name: /Studio Headphones/ });
  await product.click();
  await expect(page).toHaveURL(/\/fa\/products\/1$/);
  await page.goBack();
  await expect(page).toHaveURL(`${baseURL}${catalog}`);
  await expect(product).toBeVisible();
  await product.click();

  const color = page.getByRole("combobox", { name: "color" });
  await expect(color).toHaveCSS("font-family", /vazirmatn/i);
  const white = page.getByRole("option", { name: "White" });
  await expect(white).toHaveCSS("font-family", /vazirmatn/i);
  await color.selectOption("White");
  await expect(page.getByText("این گزینه موجود نیست.")).toBeVisible();
  await page.getByRole("link", { name: "English", exact: true }).click();
  await expect(page).toHaveURL(/\/products\/1\?option-1=White$/);
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(page.getByText("This option is out of stock.")).toBeVisible();
  await page.getByRole("link", { name: "فارسی", exact: true }).click();
  await expect(page).toHaveURL(/\/fa\/products\/1\?option-1=White$/);

  await page.goto("/fa/login?returnTo=%2Ffa%2Fproducts%2F1%3Foption-1%3DWhite");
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
  await color.selectOption("Black");
  const addRequest = page.waitForRequest(
    (request) => request.method() === "POST" && request.url().endsWith("/cart/items"),
  );
  await add.click();
  expect((await addRequest).postDataJSON()).toEqual({ variantId: 41, quantity: 1 });
  await expect(page.getByText("به سبد خرید اضافه شد.")).toHaveCSS("font-family", /vazirmatn/i);
  await expect(page.getByText("به سبد خرید اضافه شد.")).toHaveCSS("direction", "rtl");
  await expect(page.getByRole("button", { name: "افزایش تعداد" })).toBeVisible();
  await page.getByRole("link", { name: "سبد خرید", exact: true }).click();
  await expect(page).toHaveURL(/\/fa\/cart$/);
  await expect(page.getByText("جمع محصول: ۴۴٫۹۶ دلار")).toBeVisible();
  await page.getByRole("link", { name: "English", exact: true }).click();
  await expect(page).toHaveURL(/\/cart$/);
  await expect(page.getByText("Line total: 44.96 USD")).toBeVisible();
  await page.getByRole("link", { name: "فارسی", exact: true }).click();
  await expect(page).toHaveURL(/\/fa\/cart$/);

  const checkout = page.waitForResponse(
    (response) => response.request().method() === "POST" && response.url().endsWith("/orders"),
  );
  await page.getByRole("button", { name: "ثبت سفارش", exact: true }).click();
  const orderResponse = await checkout;
  expect(orderResponse.status()).toBe(201);
  const order = await orderResponse.json();
  expect(order).toMatchObject({
    total: "44.96",
    status: "PLACED",
    items: [{ variantId: 41, quantity: 1 }],
  });
  await expect(page).toHaveURL(/\/fa\/userPanel\/purchases$/);
  await page.reload();
  await expect(page.getByRole("heading", { name: "سوابق خرید" })).toBeVisible();
  const orderCard = page
    .locator("main section")
    .filter({ hasText: `شمارهٔ سفارش: ${order.id.toLocaleString("fa")}` });
  await expect(orderCard.getByText("۴۴٫۹۶ دلار", { exact: true })).toBeVisible();
  await expect(orderCard.getByRole("link", { name: /Studio Headphones/ })).toHaveAttribute(
    "href",
    "/fa/products/1",
  );
  await page.getByRole("link", { name: "English", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Purchase history" })).toBeVisible();
  await expect(page.getByText("44.96 USD", { exact: true }).first()).toBeVisible();
  await page.goto("/fa/cart");
  await expect(page.getByRole("heading", { name: "سبد خرید شما خالی است" })).toBeVisible();
  await page.getByRole("link", { name: "سوابق خرید", exact: true }).click();
  await expect(page).toHaveURL(/\/fa\/userPanel\/purchases$/);
  await expect(orderCard.getByText("۴۴٫۹۶ دلار", { exact: true })).toBeVisible();
});

test("guards Persian order history and merges the guest cart after registration", async ({
  page,
  baseURL,
}) => {
  await page.goto("/fa/userPanel/purchases");
  await expect(page).toHaveURL(/\/fa\/login\?returnTo=%2Ffa%2FuserPanel%2Fpurchases$/);
  await page.goto("/fa/products/1?option-1=Black");
  await page.getByRole("button", { name: "افزودن به سبد" }).click();
  await page.getByRole("button", { name: "افزایش تعداد" }).click();
  const key = "amin-store.guest-cart.v1";
  await expect
    .poll(() => page.evaluate((k) => JSON.parse(localStorage.getItem(k) ?? "{}").items, key))
    .toEqual([{ variantId: 41, quantity: 2 }]);
  await page.evaluate((k) => {
    const cart = JSON.parse(localStorage.getItem(k)!);
    cart.items[0].price = 0;
    localStorage.setItem(k, JSON.stringify(cart));
  }, key);
  await page.goto("/fa/cart");
  await expect(page.getByText("جمع محصول: ۸۹٫۹۲ دلار")).toBeVisible();
  await page.getByRole("link", { name: "ورود و ادامه خرید" }).click();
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
  await expect(page.getByText("جمع محصول: ۸۹٫۹۲ دلار")).toBeVisible();
  await expect(page.getByRole("button", { name: "ثبت سفارش", exact: true })).toBeEnabled();
  expect(await page.evaluate((k) => localStorage.getItem(k) === null, key)).toBe(true);
  await page.goto("/fa/login?returnTo=%2Ffa%2Fsign-in");
  await expect(page).toHaveURL(`${baseURL}/fa/home`);
});

test("serializes rotation across browser tabs and clears both cookies on logout", async ({
  page,
  context,
  request,
}) => {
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

test("allows admins into the panel and invalidates article cache after editing", async ({
  page,
  request,
  baseURL,
}) => {
  await page.goto("/login?returnTo=%2FuserPanel%2Fusers");
  await login(page, "admin");
  await expect(page).toHaveURL(/\/userPanel\/users$/);
  await expect(page.getByText("Fixture customer")).toBeVisible();
  const target = "/articles/2";
  const updated = `Updated listening guide ${Date.now()}.`;
  const previous = await request.get(target);
  await expect(previous).toBeOK();
  expect(await previous.text()).not.toContain(updated);
  const { content } = await (await request.get(fixture + target)).json();
  const update = (body: string) =>
    page.request.patch("/api/store/admin/articles/2", {
      headers: { origin: baseURL! },
      data: { content: body },
    });
  try {
    await expect(await update(`<p>${updated}</p>`)).toBeOK();
    await page.goto(target);
    await expect(page.getByText(updated)).toBeVisible();
  } finally {
    await expect(await update(content)).toBeOK();
  }
});

test.describe("Mobile storefront", () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 360, height: 800 }, colorScheme: "light" });
  test("opens the Persian home page and keeps header controls, theme and links in context", async ({
    page,
    baseURL,
  }) => {
    await page.goto("/fa");
    await expect(page).toHaveURL(baseURL + "/fa/home");
    const header = page.getByRole("banner");
    await expect(page.getByRole("heading", { level: 1 })).toContainText(/صدا را\s*حس کن/);
    await expect(page.locator("link[rel=canonical]")).toHaveAttribute("href", baseURL + "/fa/home");
    await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
    await header.getByRole("button", { name: "انتخاب تم" }).tap();
    await header.getByRole("button", { name: "تیره", exact: true }).tap();
    await expect(page.locator("html")).toHaveCSS("color-scheme", "dark");
    await page.getByRole("button", { name: "پیشنهاد بعدی" }).tap();
    await page.getByRole("link", { name: "خرید دوربین" }).tap();
    await expect(page).toHaveURL(baseURL + "/fa/products/category/cameras");
    await page.getByRole("link", { name: /Compact Mirrorless Camera/ }).tap();
    await expect(page).toHaveURL(baseURL + "/fa/products/13");
    await expect(page.getByRole("heading", { level: 1 })).toHaveCSS("direction", "rtl");
    await expect(page.locator("h1 bdi")).toHaveCSS("direction", "ltr");
    await header.getByRole("link", { name: "Amin Store", exact: true }).tap();
    await expect(page).toHaveURL(baseURL + "/fa/home");
    await header.getByRole("link", { name: "English", exact: true }).tap();
    await expect(page).toHaveURL(baseURL + "/home");
    await expect(page.locator("html")).toHaveCSS("color-scheme", "dark");
    await header.getByRole("button", { name: "Choose theme" }).tap();
    await header.getByRole("button", { name: "Light", exact: true }).tap();
    await expect(page.locator("body")).toHaveCSS("background-color", "rgb(255, 255, 255)");
    await header.getByRole("link", { name: "فارسی", exact: true }).tap();
    await expect(page).toHaveURL(baseURL + "/fa/home");
    for (const width of [320, 360, 390, 430, 768, 1024, 1280]) {
      await page.setViewportSize({ width, height: 850 });
      await expect
        .poll(() => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth))
        .toBe(true);
      await expect(header.getByRole("link", { name: "English", exact: true })).toBeInViewport();
      await expect(header.getByRole("button", { name: "انتخاب تم" })).toBeInViewport();
    }
  });
  test("retains the login destination and email on a failed attempt", async ({ page }) => {
    await page.goto("/login?returnTo=%2Fproducts%2F1%3Foption-1%3DBlack");
    await page.getByRole("link", { name: "فارسی", exact: true }).tap();
    await expect(page).toHaveURL(/\/fa\/login\?returnTo=%2Ffa%2Fproducts%2F1%3Foption-1%3DBlack/);
    const email = page.getByRole("textbox", { name: "نشانی ایمیل" });
    await email.fill("not-registered@example.test");
    await page.locator("input[type=password]").fill(password);
    await page.getByRole("button", { name: "ورود", exact: true }).tap();
    await expect(page.getByRole("dialog")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog")).toBeHidden();
    await expect(email).toHaveValue("not-registered@example.test");
    await expect(page.locator("input[type=password]")).toHaveValue("");
  });
});

test("follows the system theme and supports keyboard overrides with reduced motion", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "dark", reducedMotion: "reduce" });
  await page.goto("/home");
  const trigger = page.getByRole("button", { name: "Choose theme" });
  await expect(page.locator("html")).toHaveCSS("color-scheme", "dark");
  await trigger.press("Enter");
  await page.getByRole("button", { name: "Light", exact: true }).press("Space");
  await expect(trigger).toBeFocused();
  await expect(page.locator("html")).not.toHaveClass(/\bdark\b/);
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await trigger.press("Enter");
  await page.getByRole("button", { name: "System", exact: true }).press("Enter");
  await expect(page.locator("html")).toHaveCSS("color-scheme", "dark");
  await page.emulateMedia({ colorScheme: "light" });
  await expect(page.locator("html")).not.toHaveClass(/\bdark\b/);
  await trigger.press("Enter");
  await page.keyboard.press("Escape");
  await expect(trigger).toHaveAttribute("aria-expanded", "false");
});

test("aligns Persian fields, mixed-language product names and navigation on a small screen", async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto("/fa/products");
  const search = page.getByRole("searchbox");
  await expect(search).toHaveCSS("direction", "rtl");
  await search.fill("Studio");
  await expect(search).toHaveCSS("direction", "ltr");
  await expect(page.getByRole("heading", { name: "Studio Headphones" })).toHaveCSS("direction", "rtl");
  await search.clear();
  await expect(search).toHaveCSS("direction", "rtl");
  await page.getByRole("button", { name: "منوی فروشگاه" }).click();
  const drawer = page.getByRole("dialog", { name: "منوی فروشگاه" });
  await expect(drawer).toBeVisible();
  const bounds = await drawer.boundingBox();
  expect(bounds && bounds.x + bounds.width).toBeCloseTo(360, 0);
  await drawer.getByRole("link", { name: "خانه" }).click();
  await expect(page).toHaveURL(/\/fa\/home$/);
  const mark = page.getByRole("banner").locator(".header-inner .brand-mark");
  await expect(mark).toBeVisible();
  await expect.poll(() => mark.evaluate((node: HTMLImageElement) => node.naturalWidth)).toBeGreaterThan(0);
});

test("keeps the active deals link, Persian filters and price results in sync across breakpoints", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1918, height: 965 });
  await page.goto("/fa/products?discount-products=true");
  const deals = page.getByRole("navigation", { name: "فروشگاه" }).getByRole("link", { name: "تخفیف‌ها" });
  await expect(deals).toHaveAttribute("aria-current", "page");
  const grid = page.getByRole("region", { name: "نتایج محصولات" }).getByRole("list");
  await expect(grid).toHaveCSS("display", "grid");
  await expect(grid.getByRole("listitem")).toHaveCount(3);
  const items = await grid
    .getByRole("listitem")
    .evaluateAll((nodes) => nodes.map((node) => node.getBoundingClientRect()));
  expect(items[0].x).toBeGreaterThan(items[1].x);
  expect(items[0].y).toBe(items[2].y);
  await page.setViewportSize({ width: 360, height: 720 });
  await page.getByRole("button", { name: "فیلترها", exact: true }).click();
  const dialog = page.getByRole("dialog", { name: "فیلترها" });
  await expect(dialog.getByRole("checkbox", { name: "محصولات تخفیف‌دار" })).toBeChecked();
  const upper = dialog.getByRole("textbox", { name: "حداکثر قیمت" });
  await upper.fill("۴۵");
  await dialog.getByRole("button", { name: "نمایش نتایج" }).click();
  await expect(dialog).toBeHidden();
  await expect(page).toHaveURL(/max-price=45/);
  await expect(grid.getByRole("listitem")).toHaveCount(1);
  await page.getByRole("button", { name: "پاک کردن فیلترها" }).click();
  await expect(page).toHaveURL(/\/fa\/products$/);
  await page.getByRole("searchbox").fill("no matching products");
  await page.getByRole("link", { name: "مشاهدهٔ همهٔ محصولات", exact: true }).click();
  await expect(page.getByRole("searchbox")).toHaveValue("");
  await expect(grid).toBeVisible();
});

test("blocks ordering through an optimistic quantity write, then retries a lost reply once", async ({
  page,
}) => {
  await page.addInitScript(() => {
    const write = Storage.prototype.setItem;
    Storage.prototype.setItem = function (key, value) {
      if (this === sessionStorage && key.includes(".checkout."))
        throw new DOMException("Full", "QuotaExceededError");
      return write.call(this, key, value);
    };
  });
  await page.goto("/login?returnTo=%2Fproducts%2F1");
  await login(page, "admin");
  await page.getByRole("combobox", { name: "color" }).selectOption("Black");
  await page.getByRole("button", { name: "Add to cart" }).click();
  await page.getByRole("link", { name: "Shopping cart" }).click();
  const submit = page.getByRole("button", { name: "Complete Purchase" });
  await expect(submit).toBeEnabled();

  let releasePatch!: () => void;
  let reads = 0;
  const patch = new Promise<void>((resolve) => {
    releasePatch = resolve;
  });
  await page.route("**/api/store/cart/items/41", async (route) => {
    await patch;
    await route.continue();
  });
  await page.route("**/api/store/cart", async (route) => {
    reads++;
    await route.continue();
  });
  const writing = page.waitForRequest("**/api/store/cart/items/41");

  await page.getByRole("button", { name: "Increase quantity" }).click();
  await writing;
  await expect(submit).toBeDisabled();

  await expect(page.getByText(/Line total:.*89\.92/)).toBeVisible();
  releasePatch();
  await expect(submit).toBeEnabled();
  expect(reads).toBe(0);

  await page.route(
    "**/api/store/cart/items/41",
    (route) =>
      route.fulfill({
        status: 409,
        json: { code: "INSUFFICIENT_STOCK", message: "Insufficient stock" },
      }),
    { times: 1 },
  );
  await page.getByRole("button", { name: "Increase quantity" }).click();
  await expect(page.getByText("Could not save your cart change.")).toBeVisible();
  await expect(submit).toBeEnabled();
  await expect(page.getByText(/Line total:.*89\.92/)).toBeVisible();

  let originalOrder: number | undefined;
  await page.route(
    "**/api/store/orders",
    async (route) => {
      const response = await route.fetch();
      originalOrder = (await response.json()).id;
      await route.abort("failed");
    },
    { times: 1 },
  );
  await submit.click();
  await expect(page.getByRole("link", { name: "View purchase history" })).toBeVisible();
  expect(originalOrder).toBeDefined();
  const retried = page.waitForResponse("**/api/store/orders");
  await submit.click();
  expect(await (await retried).json()).toMatchObject({ id: originalOrder, total: "89.92" });
  await expect(page).toHaveURL(/\/userPanel\/purchases$/);
  await expect(page.getByRole("link", { name: /Studio Headphones/ })).toHaveCount(1);
});

test("keeps existing users visible when another page fails, then retries that page", async ({ page }) => {
  const pages: number[] = [];
  await page.route("**/api/store/admin/users?*", async (route) => {
    const query = new URL(route.request().url()).searchParams;
    const index = Number(query.get("page"));
    pages.push(index);
    if (pages.length === 2) return route.fulfill({ status: 503, json: { code: "API_UNAVAILABLE" } });
    await route.fulfill({
      json: {
        data: [
          {
            id: "sample-" + index,
            username: "sample",
            fullName: "Sample " + index,
            active: true,
            createdAt: "2026-01-01",
          },
        ],
        meta: { page: index, totalPages: 2, total: 2 },
      },
    });
  });
  await page.goto("/login?returnTo=%2FuserPanel%2Fusers");
  await login(page, "admin");
  await expect(page.getByText("Sample 1")).toBeVisible();
  expect(pages).toEqual([1]);
  await page.getByRole("button", { name: "Load more" }).click();
  const failure = page.getByRole("main").getByRole("alert");
  await expect(failure).toBeVisible();
  await expect(failure).toContainText("We couldn't load this page.");
  await expect(page.getByText("Sample 1")).toBeVisible();
  await failure.getByRole("button", { name: "Try again" }).click();
  await expect(page.getByText("Sample 2")).toBeVisible();
  await expect(page.getByRole("button", { name: "Load more" })).toHaveCount(0);
  expect(pages).toEqual([1, 2, 2]);
});

test("saves favorites per account in this browser, including across language changes", async ({
  page,
  context,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/login?returnTo=%2Fproducts%2F1");
  await login(page, "customer");
  const save = page.getByRole("button", { name: "Save to favorites" });
  await save.click();
  await expect(save).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("link", { name: "View favorites" }).click();
  await expect(page).toHaveURL(/\/userPanel\/favoriteList$/);
  await page.reload();
  await expect(page.getByRole("link", { name: /Studio Headphones/ })).toBeVisible();
  await page.getByRole("link", { name: "فارسی" }).click();
  await expect(page).toHaveURL(/\/fa\/userPanel\/favoriteList$/);
  const other = await context.newPage();
  await other.goto("/userPanel/favoriteList");
  const remove = page.getByRole("button", { name: /حذف از علاقه/ });
  await expect(remove).toBeVisible();
  await other.getByRole("button", { name: /Remove from favorites/ }).click();
  await expect(page.getByRole("heading", { name: "هنوز محصولی ذخیره نکرده‌اید" })).toBeVisible();
  await other.close();
  await page.goto("/products/1");
  await save.click();
  await expect(save).toHaveAttribute("aria-pressed", "true");
  await page.goto("/userPanel/favoriteList");
  await page.getByRole("button", { name: "Logout" }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Log out" }).click();
  await expect(page).toHaveURL(/\/home$/);
  await page.goto("/login?returnTo=%2FuserPanel%2FfavoriteList");
  await login(page, "admin");
  await expect(page.getByRole("heading", { name: "No favorites yet" })).toBeVisible();
});

test("does not allow adding when the cart is unknown and recovers after retry", async ({ page }) => {
  await page.route("**/api/store/cart", (route) =>
    route.fulfill({ status: 503, json: { code: "API_UNAVAILABLE" } }),
  );
  await page.goto("/login?returnTo=%2Fproducts%2F1");
  await login(page, "customer");
  await page.getByRole("combobox", { name: "color" }).selectOption("Black");
  await expect(page.getByText("Your cart couldn't be loaded.")).toBeVisible();
  await expect(page.getByRole("button", { name: "Add to cart" })).toHaveCount(0);
  await page.unroute("**/api/store/cart");
  await page.getByRole("button", { name: "Try again" }).click();
  await expect(page.getByRole("button", { name: "Add to cart" })).toBeEnabled();
});

test("keeps private responses out of caches and limits browser and gateway operations", async ({
  request,
}) => {
  const home = await request.get("/fa/home");
  expect(home.headers()["content-security-policy"]).toContain("frame-ancestors 'none'");
  expect(home.headers()["x-content-type-options"]).toBe("nosniff");
  const cart = await request.get("/api/store/cart");
  expect(cart.status()).toBe(401);
  expect(cart.headers()["cache-control"]).toContain("no-store");
  expect((await request.post("/api/store/orders", { data: {} })).status()).toBe(403);
  expect((await request.delete("/api/store/products/1")).status()).toBe(404);
});

test("places the footer at the viewport bottom on short pages and after long content", async ({ page }) => {
  for (const [path, width, height] of [
    ["/fa/articles", 1920, 961],
    ["/articles", 1280, 1024],
    ["/fa/articles", 390, 844],
    ["/products", 390, 844],
  ] as const) {
    await page.setViewportSize({ width, height });
    await page.goto(path);
    await page.evaluate(() => document.fonts.ready);
    const footer = page.getByRole("contentinfo");
    await expect(footer).toBeVisible();
    const layout = await footer.evaluate((element) => {
      const rect = element.getBoundingClientRect();
      return {
        gap: document.documentElement.scrollHeight - rect.bottom - window.scrollY,
        screenGap: innerHeight - rect.bottom,
        overlap: document.querySelector("main")!.getBoundingClientRect().bottom - rect.top,
      };
    });
    expect(Math.abs(layout.gap)).toBeLessThan(1);
    expect(layout.overlap).toBeLessThanOrEqual(0);
    if (width >= 1280) expect(Math.abs(layout.screenGap)).toBeLessThan(1);
    if (path === "/products") expect(layout.screenGap).toBeLessThan(0);
  }
});

test("edits delivery days and submits stock separately on mobile", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/login?returnTo=%2FuserPanel%2Fproducts");
  await login(page, "admin");
  await page.getByRole("button", { name: "Edit", exact: true }).first().click();
  const dialog = page.getByRole("dialog", { name: "Edit product" });
  const days = dialog.getByRole("spinbutton", { name: "delivery time (days)" });
  await expect(days).toHaveValue("2");
  await expect(dialog.getByRole("checkbox", { name: "Sales enabled" })).toBeChecked();
  const inventory = dialog.getByRole("form", { name: "Variant 41" });
  const delta = inventory.getByRole("spinbutton");
  const reason = inventory.getByRole("textbox");
  let adjustments = 0;
  let edits = 0;
  await page.route("**/api/store/admin/variants/41/inventory", async (route) => {
    adjustments++;
    await route.fulfill({ json: { id: 41, stock: 7 } });
  });
  await page.route("**/api/store/admin/products/1", async (route) => {
    edits++;
    await route.fulfill({ json: { id: 1 } });
  });
  await delta.fill("2");
  await reason.fill("Restocked");
  const adjustment = page.waitForRequest("**/api/store/admin/variants/41/inventory");
  await reason.press("Enter");
  expect((await adjustment).postDataJSON()).toEqual({ delta: 2, reason: "Restocked" });
  await expect(inventory.getByRole("status")).toHaveText("Inventory updated.");
  await expect(delta).toHaveValue("");
  await expect(reason).toHaveValue("");
  expect(edits).toBe(0);
  await days.fill("14");
  const update = page.waitForRequest("**/api/store/admin/products/1");
  await dialog.getByRole("button", { name: "Save changes" }).click();
  const payload = (await update).postDataJSON();
  expect(payload).toMatchObject({ shippingLeadDays: 14, price: "49.95", saleEnabled: true, categoryId: 1 });
  expect(payload).not.toHaveProperty("options");
  await expect(dialog).toBeHidden();
  expect(adjustments).toBe(1);
  expect(edits).toBe(1);
});

test("renders readable articles and validates page boundaries without JavaScript", async ({
  browser,
  baseURL,
  request,
}) => {
  const page = await browser.newPage({
    baseURL,
    javaScriptEnabled: false,
    viewport: { width: 320, height: 780 },
  });
  try {
    await page.goto("/fa/articles");
    await page.getByRole("link", { name: "Choosing headphones", exact: true }).click();
    await expect(page.getByRole("heading", { level: 1, name: "Choosing headphones" })).toBeVisible();
    await expect(page.getByText("Find your fit.")).toBeVisible();
    await expect(page.getByRole("table")).toBeVisible();
    await expect(page.locator("article time")).toHaveCount(1);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
    expect((await request.get("/articles?page=0")).status()).toBe(404);
    expect((await request.get("/fa/articles?page=100000")).status()).toBe(404);
  } finally {
    await page.close();
  }
});

test("changes a title without rewriting article content and preserves a draft on cancelled dismissal", async ({
  page,
  request,
  baseURL,
}) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/login?returnTo=%2FuserPanel%2Farticles");
  await login(page, "admin");
  await expect(page.getByRole("button", { name: "New article" })).toBeVisible();
  await expect(page.getByRole("textbox", { name: "Article content" })).toHaveCount(0);
  await page.getByRole("button", { name: "Edit Listening guide" }).click();
  const dialog = page.getByRole("dialog", { name: "Edit article" });
  await expect(dialog.getByRole("textbox", { name: "Article content" })).toBeVisible();
  const title = dialog.getByRole("textbox", { name: "Title", exact: true });
  await title.fill("هر روز با موسیقی");
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "Keep editing" }).click();
  await expect(title).toHaveValue("هر روز با موسیقی");
  expect(await dialog.evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(1);
  const original = await (await request.get(fixture + "/articles/2")).json();
  try {
    const edit = page.waitForRequest("**/api/store/admin/articles/2");
    await dialog.getByRole("button", { name: "Save changes" }).click();
    expect((await edit).postDataJSON()).toEqual({ title: "هر روز با موسیقی" });
    await expect(dialog).toBeHidden();
    await expect(page.getByRole("link", { name: "هر روز با موسیقی" })).toBeVisible();
    const fa = await request.get("/fa/articles/2");
    expect(await fa.text()).toContain("هر روز با موسیقی");
    const persisted = await (await request.get(fixture + "/articles/2")).json();
    expect(persisted).toMatchObject({ content: original.content, image: original.image });
  } finally {
    await expect(
      await page.request.patch("/api/store/admin/articles/2", {
        headers: { origin: baseURL! },
        data: { title: original.title },
      }),
    ).toBeOK();
  }
  await page.getByRole("button", { name: "New article" }).click();
  const form = page.getByRole("dialog", { name: "New article" });
  await form.getByRole("button", { name: "Publish article" }).click();
  await expect(form.getByText("Enter an article title.")).toBeVisible();
  await expect(form.getByText("Choose an image.")).toBeVisible();
});

test("guest edits and removal stay local across tabs", async ({ page, context }) => {
  const writes: string[] = [];
  context.on("request", (req) => {
    if (req.url().includes("/api/store/cart/items")) writes.push(req.method());
  });
  await page.goto("/products/1?option-1=Black");
  await page.getByRole("button", { name: "Add to cart" }).click();
  await expect(page.getByRole("button", { name: "Increase quantity" })).toBeEnabled();
  const second = await context.newPage();
  await second.goto("/cart");
  await expect(second.getByText(/Line total:.*44\.96/)).toBeVisible();
  await page.getByRole("button", { name: "Increase quantity" }).click();
  await expect(second.getByText(/Line total:.*89\.92/)).toBeVisible();
  await page.getByRole("button", { name: "Decrease quantity" }).click();
  await page.getByRole("button", { name: "Remove item" }).click();
  await expect(second.getByRole("heading", { name: "Your cart is empty" })).toBeVisible();
  expect(writes).toEqual([]);
});
