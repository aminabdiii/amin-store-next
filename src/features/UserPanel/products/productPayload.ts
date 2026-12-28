import type { FormState } from "react-hook-form";
import type { Product } from "@/lib/contracts";
import type { ProductInput } from "@/services/productsApi";
export function valuesOf(group: { values: string; original?: string[] }) {
  // A stored value can itself contain a comma. Keep the original boundaries.
  if (group.original && group.values === group.original.join(", ")) return group.original;
  return group.values.split(/[,،]/).map((part) => part.trim());
}

export function productDefaults(product?: Product | null) {
  return {
    title: product?.title ?? "",
    price: product?.price ?? "",
    categoryId: String(product?.category.id ?? ""),
    description: product?.description ?? "",
    shippingLeadDays: String(product?.shippingLeadDays ?? 1),
    discount: String(product?.discount ?? 0),
    saleEnabled: product?.saleEnabled ?? true,
    isPreSale: product?.isPreSale ?? false,
    options: (product?.options ?? []).map((group): { name: string; values: string; original?: string[] } => ({
      name: group.name,
      values: group.values.map((v) => v.value).join(", "),
      original: group.values.map((v) => v.value),
    })),
  };
}

export type ProductValues = ReturnType<typeof productDefaults> & { image: FileList; gallery: FileList };
export function productPayload(
  values: ProductValues,
  dirty: FormState<ProductValues>["dirtyFields"],
  product: Product | null | undefined,
  imageIds?: string[],
) {
  const valuesToSave = {
    title: values.title.trim(),
    categoryId: Number(values.categoryId),
    price: values.price,
    description: values.description,
    shippingLeadDays: Number(values.shippingLeadDays),
    discount: Number(values.discount),
    saleEnabled: values.saleEnabled,
    isPreSale: values.isPreSale,
  };
  const fields: ProductInput = { ...valuesToSave };
  if (product) {
    for (const key of Object.keys(valuesToSave) as (keyof typeof valuesToSave)[])
      if (!dirty[key]) delete fields[key];
  }
  if (imageIds) fields.imageIds = imageIds;
  // Do not reinterpret existing option text unless the group itself was edited.
  if (!product || dirty.options) {
    const previous = (product?.options ?? []).map((group) => ({
      name: group.name,
      values: group.values.map((v) => v.value),
    }));
    const next = values.options.map((group) => ({ name: group.name, values: valuesOf(group) }));
    if (JSON.stringify(previous) !== JSON.stringify(next)) fields.options = next;
  }
  return fields;
}
