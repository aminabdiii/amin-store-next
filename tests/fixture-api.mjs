import { createServer } from "node:http";
import { readFileSync } from "node:fs";
import { randomUUID, scryptSync, timingSafeEqual } from "node:crypto";
import { discountedPrice } from "../src/utils/money.js";

const port = Number(process.env.STORE_FIXTURE_PORT || 4311);
const media = new Map();
function image(name) {
  const path = `/media/${name}.webp`;
  if (!media.has(path)) media.set(path, readFileSync(new URL(`./media/${name}.webp`, import.meta.url)));
  return { id: name, url: `http://127.0.0.1:${port}${path}` };
}
const categories = ["Audio", "Watches", "Cameras", "Speakers", "Gaming", "Keyboards"].map((title, index) => {
  const slug = title.toLowerCase();
  return { id: index + 1, title, titleFa: index === 0 ? "لوازم صوتی" : null, slug, image: image(slug) };
});
const category = categories[0];
const product = {
  id: 1,
  title: "Studio Headphones",
  description: "Closed-back studio headphones.",
  price: "49.95",
  discount: 10,
  rating: "4.50",
  views: 10,
  currency: "USD",
  shippingLeadDays: 2,
  isPreSale: false,
  saleEnabled: true,
  isAvailable: true,
  category,
  images: [category.image],
  options: [
    {
      id: 1,
      name: "color",
      values: [
        { id: 1, value: "Black" },
        { id: 2, value: "White" },
      ],
    },
  ],
  variants: [
    { id: 41, stock: 5, options: { color: "Black" } },
    { id: 42, stock: 0, options: { color: "White" } },
  ],
};
const highlights = categories.slice(1).map((category, index) => ({
  ...product,
  id: 12 + index,
  category,
  images: [category.image],
  title: [
    "Sport Watch",
    "Compact Mirrorless Camera",
    "Portable Speaker",
    "Wireless Controller",
    "Mechanical Keyboard",
  ][index],
  description: [
    "Track workouts and daily activity on your wrist.",
    "A compact interchangeable-lens camera for everyday photography.",
    "Portable wireless audio with a woven carrying strap.",
    "A wireless game controller with dual analog sticks.",
    "A compact keyboard with tactile switches.",
  ][index],
  price: ["189.00", "479.00", "69.00", "84.00", "125.00"][index],
  discount: index % 2 ? 15 : 0,
}));
const products = [
  product,
  ...highlights,
  ...Array.from({ length: 10 }, (_, index) => ({
    ...product,
    id: index + 2,
    description: "",
    title: index === 8 ? "هدفون استودیو" : `Desk Accessory ${index + 1}`,
    discount: 0,
    price: "25.00",
    isPreSale: index === 8,
    images: [image(["earbuds", "mice", "power", "speakers", "keyboards"][index % 5])],
    isAvailable: index !== 9,
    saleEnabled: index !== 9,
    variants: index === 9 ? product.variants.map((variant) => ({ ...variant, stock: 0 })) : product.variants,
  })),
].map((item) => ({
  ...item,
  variants: item.variants.map((variant) => ({ ...variant, id: variant.id + 2 * (item.id - 1) })),
}));
const articles = [
  {
    id: 2,
    title: "Listening guide",
    createdAt: "2026-03-16T12:00:00Z",
    content:
      "<p>Sound for everyday work.</p><h2>Start with your space</h2><p>A busy train, a shared office and a quiet room each call for a different fit. Try your usual listening position before choosing a pair.</p><blockquote>Comfort matters most on the longest days.</blockquote>",
    image: { url: "/campaigns/sound.webp" },
  },
  {
    id: 1,
    title: "Choosing headphones",
    createdAt: "2026-02-10T12:00:00Z",
    content:
      "<p>Find your fit.</p><p>Compare the ear cushions, the headband and the weight before you decide. If you wear glasses, check the pressure around your ears.</p><h2>Compare designs</h2><table><thead><tr><th>Design</th><th>Where it works</th></tr></thead><tbody><tr><td>Over-ear</td><td>At a desk</td></tr><tr><td>In-ear</td><td>On the move</td></tr></tbody></table>",
    image: image("audio"),
  },
];
const users = new Map();
const registrations = new Map();
for (const [username, role] of [
  ["customer", "CUSTOMER"],
  ["admin", "ADMIN"],
]) {
  const email = `${username}@example.test`;
  users.set(email, {
    id: randomUUID(),
    username,
    fullName: `Fixture ${username}`,
    email,
    role,
    active: true,
    createdAt: "2026-01-01T00:00:00.000Z",
    avatar: null,
  });
}
const tokens = new Map();
const refreshes = new Map();
const carts = new Map();
const merges = new Set();
const orders = new Map();
let rotateCount = 0;
let unhealthy = false;

function pair(user) {
  const accessToken = randomUUID();
  const refreshToken = randomUUID();
  const session = { user, accessToken, refreshToken };
  tokens.set(accessToken, session);
  refreshes.set(refreshToken, session);
  return { ...session, expiresIn: 900 };
}

createServer(async (req, res) => {
  const url = new URL(req.url, "http://127.0.0.1");
  const path = url.pathname.replace(/^\/api\/v1/, "");
  const method = req.method;
  if (media.has(path)) {
    res.writeHead(200, { "Content-Type": "image/webp" });
    return res.end(media.get(path));
  }
  function json(status, body) {
    res.writeHead(status, { "Content-Type": "application/json" });
    res.end(body === undefined ? undefined : JSON.stringify(body));
  }
  function page(records) {
    const current = Number(url.searchParams.get("page") || 1);
    const limit = Number(url.searchParams.get("limit") || 20);
    const total = records.length;
    return json(200, {
      data: records.slice((current - 1) * limit, current * limit),
      meta: { page: current, limit, total, totalPages: Math.ceil(total / limit) },
    });
  }
  async function body() {
    const chunks = [];
    for await (const chunk of req) chunks.push(chunk);
    return JSON.parse(Buffer.concat(chunks).toString() || "{}");
  }
  function error(status, code) {
    return json(status, { statusCode: status, code, message: code });
  }

  if (path === "/health") return json(200, { status: "ok" });
  if (path === "/__test/state" && method === "GET") return json(200, { rotateCount });
  if (path === "/__test/outage" && method === "POST") {
    unhealthy = (await body()).active;
    return json(204);
  }
  if (unhealthy && path.startsWith("/products")) return error(503, "UNAVAILABLE");

  if (path === "/auth/login" || path === "/auth/register") {
    const values = await body();
    if (typeof values.password !== "string" || !values.password || values.password.length > 128)
      return error(400, "INVALID_INPUT");
    if (path.endsWith("register")) {
      if (users.has(values.email)) return error(409, "EMAIL_EXISTS");
      users.set(values.email, {
        id: randomUUID(),
        username: values.username,
        email: values.email,
        fullName: values.fullName,
        role: "CUSTOMER",
        createdAt: "2026-01-01T00:00:00.000Z",
        avatar: null,
      });
      const { id } = users.get(values.email);
      registrations.set(id, scryptSync(values.password, id, 32));
    }
    const user = users.get(values.email);
    if (!user) return error(401, "INVALID_CREDENTIALS");
    const registered = registrations.get(user.id);
    const valid = registered
      ? timingSafeEqual(registered, scryptSync(values.password, user.id, 32))
      : process.env.STORE_TEST_PASSWORD && values.password === process.env.STORE_TEST_PASSWORD;
    if (!valid) return error(401, "INVALID_CREDENTIALS");
    return json(path.endsWith("register") ? 201 : 200, pair(user));
  }
  if (path === "/auth/refresh") {
    const { refreshToken } = await body();
    const session = refreshes.get(refreshToken);
    if (!session) return error(401, "INVALID_REFRESH");
    refreshes.delete(refreshToken);
    tokens.delete(session.accessToken);
    rotateCount++;
    return json(200, pair(session.user));
  }
  if (path === "/products" && method === "GET") {
    const search = url.searchParams.get("search")?.toLowerCase();
    if (search === "desk") await new Promise((resolve) => setTimeout(resolve, 900));
    const available = url.searchParams.get("available");
    const preSale = url.searchParams.get("preSale");
    const discounted = url.searchParams.get("discounted");
    const minPrice = url.searchParams.get("minPrice");
    const maxPrice = url.searchParams.get("maxPrice");
    const filtered = products.filter((p) => {
      const price = Number(discountedPrice(p.price, p.discount));
      return (
        (!search || p.title.toLowerCase().includes(search)) &&
        (available === null || String(p.isAvailable) === available) &&
        (preSale === null || String(p.isPreSale) === preSale) &&
        (discounted === null || String(p.discount > 0) === discounted) &&
        (minPrice === null || price >= Number(minPrice)) &&
        (maxPrice === null || price <= Number(maxPrice)) &&
        (!url.searchParams.has("category") || p.category.slug === url.searchParams.get("category"))
      );
    });
    return page(filtered);
  }
  if (path === "/categories") return page(categories);
  if (path === "/articles") return page(articles);
  if (/^\/articles\/\d+$/.test(path)) {
    const article = articles.find(({ id }) => id === Number(path.split("/").at(-1)));
    return article ? json(200, article) : error(404, "NOT_FOUND");
  }
  if (/^\/products\/\d+$/.test(path)) {
    const item = products.find((p) => p.id === Number(path.split("/").at(-1)));
    return item ? json(200, item) : error(404, "NOT_FOUND");
  }
  if (path.endsWith("/related"))
    return page(products.filter((item) => item.id !== Number(path.split("/")[2])).slice(0, 4));
  if (path.endsWith("/reviews") && method === "GET" && !path.startsWith("/admin/")) return page([]);
  if (path.endsWith("/views")) return json(204);
  if (["/faqs", "/brands", "/features"].includes(path)) return page([]);

  function setItem(cart, variantId, data) {
    const selected = products.find((p) => p.variants.some((v) => v.id === variantId));
    const variant = selected?.variants.find((v) => v.id === variantId);
    const quantity = data.quantity;
    if (!selected?.isAvailable || !Number.isInteger(quantity) || quantity < 1 || quantity > variant.stock)
      return false;
    const netUnitPrice = discountedPrice(selected.price, selected.discount);
    cart.set(variantId, {
      id: variantId,
      variantId,
      productId: selected.id,
      title: selected.title,
      imageUrl: selected.images[0].url,
      options: variant.options,
      quantity,
      price: selected.price,
      netUnitPrice,
      lineTotal: ((Number(netUnitPrice.replace(".", "")) * quantity) / 100).toFixed(2),
      discount: selected.discount,
      isAvailable: true,
      stock: variant.stock,
    });
    return true;
  }
  if (path === "/cart/preview") {
    const rows = new Map();
    for (const item of (await body()).items) setItem(rows, item.variantId, item);
    const cartItems = [...rows.values()];
    return json(201, {
      cartItems,
      total: cartItems.reduce((sum, item) => sum + Number(item.lineTotal), 0).toFixed(2),
      currency: "USD",
      requiresResolution: false,
    });
  }
  const session = tokens.get(req.headers.authorization?.replace(/^Bearer /, ""));
  if (!session) return error(401, "INVALID_TOKEN");
  const { user, accessToken, refreshToken } = session;
  if (path.startsWith("/admin/") && user.role !== "ADMIN") return error(403, "FORBIDDEN");
  if (path === "/auth/logout") {
    tokens.delete(accessToken);
    refreshes.delete(refreshToken);
    return json(200, {});
  }
  if (path === "/auth/password") return error(401, "INVALID_PASSWORD");
  if (path === "/users/me") return json(200, user);
  if (method === "GET" && path === "/admin/products") return page(products);
  if (method === "GET" && path === "/admin/products/1") return json(200, product);
  if (method === "GET" && path === "/admin/categories") return page(categories);
  if (method === "PATCH" && path === "/admin/categories/3") {
    const patch = await body();
    if (Object.keys(patch).length !== 1 || !("titleFa" in patch)) return error(400, "INVALID_CATEGORY");
    Object.assign(categories[2], patch);
    return json(200, categories[2]);
  }
  if (method === "GET" && path === "/admin/articles") return page(articles);
  if (method === "GET" && path === "/admin/orders") return page([...orders.values()].flat());
  if (method === "GET" && path === "/admin/reviews") return page([]);
  if (path === "/admin/users")
    return page(
      [...users.values()].filter(
        (row) => url.searchParams.get("excludeSelf") !== "true" || row.id !== user.id,
      ),
    );
  if (path === "/admin/articles/2" && method === "PATCH") {
    Object.assign(articles[0], await body());
    return json(200, articles[0]);
  }
  if (path === "/reviews") return json(201, { approved: false });

  const cart = carts.get(user.id) ?? new Map();
  if (path === "/cart/merge") {
    const { mergeId, items } = await body();
    if (!merges.has(mergeId)) {
      for (const { variantId, quantity } of items)
        setItem(cart, variantId, { quantity: quantity + (cart.get(variantId)?.quantity ?? 0) });
      merges.add(mergeId);
      carts.set(user.id, cart);
    }
  }
  if (path.startsWith("/cart/items") && (method === "POST" || method === "PATCH")) {
    const data = await body();
    const variantId = method === "POST" ? data.variantId : Number(path.split("/").at(-1));
    if ((method === "POST" && Object.keys(data).length !== 2) || !setItem(cart, variantId, data))
      return error(400, "INVALID_VARIANT");
    carts.set(user.id, cart);
  } else if (method === "DELETE" && path.startsWith("/cart")) {
    if (path.startsWith("/cart/items/")) cart.delete(Number(path.split("/").at(-1)));
    else cart.clear();
  }

  const items = [...cart.values()];
  const total = (items.reduce((sum, item) => sum + Number(item.lineTotal.replace(".", "")), 0) / 100).toFixed(
    2,
  );
  if (path.startsWith("/cart"))
    return json(200, {
      merged: path === "/cart/merge",
      cartItems: items,
      total,
      currency: "USD",
      requiresResolution: false,
    });

  if (path === "/orders") {
    const history = orders.get(user.id) || [];
    if (method === "GET") return page(history);
    const key = req.headers["idempotency-key"];
    const previous = history.find((order) => order.key === key);
    if (previous) return json(201, previous);
    if (!key || Object.keys(await body()).length || !items.length) return error(422, "INVALID_ORDER");
    const order = {
      key,
      id: history.length + 1,
      total,
      currency: "USD",
      status: "PLACED",
      paymentStatus: "NOT_COLLECTED",
      createdAt: "2026-01-01T00:00:00.000Z",
      deliveryDate: "2026-01-03",
      items: items.map((item) => ({ ...item, unitPrice: item.price })),
    };
    history.unshift(order);
    orders.set(user.id, history);
    carts.delete(user.id);
    return json(201, order);
  }
  return error(404, "NOT_FOUND");
}).listen(port, "127.0.0.1");
