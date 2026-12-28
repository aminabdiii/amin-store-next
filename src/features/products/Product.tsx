import type { Product as ProductData } from "@/lib/contracts";
import type { Locale } from "@/routing/paths";
import Link from "next/link";
import { HiStar } from "react-icons/hi";
import { discountedPrice } from "../../utils/money";
import { productPath } from "../../routing/paths";
import ProductImage from "../../ui/ProductImage";
import { catalogCopy, catalogMoney } from "./catalog-copy";

export default function Product({ product, locale = "en" }: { product: ProductData; locale?: Locale }) {
  const { discount, id, images, shippingLeadDays, price, title, rating, isPreSale, isAvailable } = product;
  const copy = catalogCopy[locale];

  return (
    <Link href={productPath(id, locale)} className="relative flex h-full min-w-0 flex-col gap-2 rounded-2xl">
      <ProductImage className="product-shot mb-1 w-full" src={images?.[0]?.url} />
      {discount > 0 && isAvailable && (
        <span className="deal-tag absolute start-2 top-2 sm:start-4 sm:top-4">{copy.discount(discount)}</span>
      )}
      <h3 className="line-clamp-2 text-sm font-semibold sm:text-base">
        <bdi>{title}</bdi>
      </h3>
      <div className="mt-auto flex flex-wrap items-center justify-between gap-1 text-xs text-[var(--muted)] sm:text-sm">
        <span>
          {!isAvailable ? copy.unavailable : isPreSale ? copy.presale : copy.shipping(shippingLeadDays)}
        </span>
        {Number(rating) > 0 && (
          <span className="inline-flex items-center gap-1 font-medium">
            <HiStar className="text-amber-500" />
            {copy.rating(rating)}
          </span>
        )}
      </div>
      <div className="flex flex-wrap items-center gap-x-2 font-semibold sm:text-lg">
        <span>{catalogMoney(discountedPrice(price, discount), locale)}</span>
        {discount > 0 && (
          <del className="text-xs font-medium text-[var(--muted)] sm:text-sm">
            {catalogMoney(price, locale)}
          </del>
        )}
      </div>
    </Link>
  );
}
