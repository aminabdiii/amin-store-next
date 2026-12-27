import Select from "@/ui/Select";
import Toggle from "@/ui/Toggle";
import ImageField from "../ImageField";
import ProductsInputBox from "./ProductsInputBox";
import { catalogPriceRange } from "@/lib/catalog-query";

export default function ProductFields({ register, categories, product }) {
  return (
    <>
      <ProductsInputBox
        title="title"
        type="text"
        defaultValue={product?.title}
        register={register("title", {
          required: "Enter a title.",
          validate: (value) =>
            (value.trim().length > 0 && value.length <= 250) || "Enter a title of up to 250 characters.",
        })}
      />
      <label className="grid min-w-0 gap-2 font-semibold">
        Category
        <Select
          className="font-normal"
          defaultValue={product?.category?.id ?? product?.category}
          {...register("category", { required: "Select a category." })}
        >
          <option value="">Select a category</option>
          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.title}
            </option>
          ))}
        </Select>
      </label>
      <ProductsInputBox
        title="price"
        type="number"
        defaultValue={product?.price}
        register={register("price", {
          required: "Enter a price.",
          validate: (value) =>
            !!catalogPriceRange(String(value), null) ||
            "Enter a non-negative USD price with up to two decimal places.",
        })}
      />
      <ProductsInputBox
        title="discount"
        type="number"
        defaultValue={product?.discount}
        register={register("discount", {
          max: { value: 99, message: "Discount cannot exceed 99%." },
          min: { value: 0, message: "Discount cannot be negative." },
        })}
      />
      <ProductsInputBox
        title="delivery time (days)"
        type="number"
        defaultValue={product?.shippingLeadDays ?? 1}
        register={register("postType", {
          required: "Enter delivery time in days.",
          min: { value: 1, message: "Delivery takes at least one day." },
          max: { value: 365, message: "Delivery cannot exceed 365 days." },
        })}
      />
      <div className="grid content-end gap-x-4 text-sm font-medium min-[360px]:grid-cols-2 xs:grid-cols-1 md:grid-cols-2">
        <label className="flex min-h-12 cursor-pointer items-center justify-between gap-2 border-b">
          Sales enabled
          <Toggle defaultChecked={product?.saleEnabled} {...register("isAvailable")} />
        </label>
        <label className="flex min-h-12 cursor-pointer items-center justify-between gap-2 border-b">
          Pre-order
          <Toggle defaultChecked={product?.isPreSale} {...register("isPreSale")} />
        </label>
      </div>
      <label className="grid gap-2 font-semibold xs:col-span-2">
        Description
        <textarea
          className="w-full rounded-xl border p-3 text-base font-normal leading-7"
          rows={4}
          maxLength={50000}
          defaultValue={product?.description}
          {...register(
            "description",
            product
              ? {}
              : {
                  required: "Enter a description.",
                  minLength: { value: 40, message: "Enter a description of at least 40 characters." },
                },
          )}
        />
      </label>
      <ImageField label="Main image" required={!product} register={register} />
      <ImageField label="Other images" name="otherImages" register={register} multiple />
      <p className="text-sm text-[var(--muted)] xs:col-span-2">
        Up to 20 JPEG, PNG or WebP images, 5 MB each.
      </p>
    </>
  );
}
