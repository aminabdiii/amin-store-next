import { discountedPrice } from "../../utils/money";
import { catalogCopy, catalogMoney } from "../products/catalog-copy";
export default function PriceSection({ discount, price, locale }) {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <span className="text-2xl font-semibold">{catalogMoney(discountedPrice(price, discount), locale)}</span>
      {discount > 0 && (
        <>
          <del className="text-[var(--muted)]">{catalogMoney(price, locale)}</del>
          <span className="deal-tag">
            {catalogCopy[locale].discount(discount)} {locale === "fa" ? "تخفیف" : "off"}
          </span>
        </>
      )}
    </div>
  );
}
