function cents(value: string) {
  const [whole, fraction = ""] = String(value ?? "0").split(".");
  return BigInt(whole) * 100n + BigInt(fraction.padEnd(2, "0").slice(0, 2));
}
function decimal(value: bigint) {
  return `${value / 100n}.${String(value % 100n).padStart(2, "0")}`;
}
export function formatMoney(value: string) {
  return decimal(cents(value));
}
export function discountedPrice(value: string, discount = 0) {
  return decimal((cents(value) * BigInt(100 - Number(discount)) + 50n) / 100n);
}
export function lineAmount(unitPrice: string, quantity: number) {
  return decimal(cents(unitPrice) * BigInt(quantity));
}
export function cartAmount(items: { lineTotal: string }[]) {
  return decimal(items.reduce((sum, item) => sum + cents(item.lineTotal), 0n));
}
