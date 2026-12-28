import type { Product } from "@/lib/contracts";
export function selectVariant(variants: Product["variants"], selection: Record<string, string>) {
  return variants.find(
    (variant) =>
      Object.keys(variant.options).length === Object.keys(selection).length &&
      Object.entries(variant.options).every(([name, value]) => selection[name] === value),
  );
}
