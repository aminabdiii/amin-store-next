import Select from "@/ui/Select";
import { useEffect, useRef } from "react";
import { FiShoppingBag, FiLogIn } from "react-icons/fi";
import FavoriteButton from "../UserPanel/favoriteList/FavoriteButton";
import ShareButton from "../../ui/ShareButton";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { authPath, productPath } from "../../routing/paths";
import { useUpdateProductView } from "./useUpdateProductView";
import { useAddItemToCart } from "../cart/useAddItemToCart";
import { useGetUserCartItems } from "../cart/useGetUserCartItems";
import { selectVariant } from "../../utils/variants";
import PriceSection from "./PriceSection";
import CounterSection from "./CounterSection";
function InformationSection({ product, userId, locale }) {
  const { discount, price, title, description, options = [], variants = [], isAvailable } = product;
  const persian = locale === "fa";
  const search = useSearchParams();
  const query = search.size ? `?${search}` : "";
  const { addToCart, isPending } = useAddItemToCart(locale);
  const { cartProducts, busy, error, refetch } = useGetUserCartItems();
  const { productViewUpdater } = useUpdateProductView();
  const viewedId = useRef();
  useEffect(() => {
    if (viewedId.current !== product.id) {
      viewedId.current = product.id;
      productViewUpdater();
    }
  }, [product.id, productViewUpdater]);
  const selection = Object.fromEntries(
    options.flatMap(({ id, name, values }) => {
      const value = search.get(`option-${id}`);
      return values.some((option) => option.value === value) ? [[name, value]] : [];
    }),
  );
  function selectOption(id, value) {
    const url = new URL(window.location.href);
    url.searchParams.set(`option-${id}`, value);
    window.history.replaceState(null, "", url);
  }
  const variant = selectVariant(variants, selection);
  const inCart = variant && cartProducts?.cartItems.some((item) => item.variantId === variant.id);
  const canAdd = isAvailable && variant?.stock > 0 && !!cartProducts && !busy && !error && !inCart;
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        if (userId && canAdd) addToCart({ variantId: variant.id, quantity: 1 });
      }}
      className="flex min-w-0 flex-col gap-6 md:py-4 lg:py-10"
    >
      <h1 className="page-title">
        <bdi>{title}</bdi>
      </h1>
      <PriceSection discount={discount} price={price} locale={locale} />
      {description && (
        <p className="whitespace-pre-line break-words leading-8 text-[var(--muted)]">
          <bdi>{description}</bdi>
        </p>
      )}
      {options.length > 0 && (
        <div className="space-y-3 border-t pt-7">
          <div className="grid gap-4 lg:grid-cols-2">
            {options.map((option) => (
              <label className="grid gap-2 text-sm font-semibold" key={option.id}>
                <span>
                  <bdi>{option.name}</bdi>
                </span>
                <Select
                  value={selection[option.name] || ""}
                  className="font-normal"
                  disabled={!isAvailable}
                  onChange={(event) => selectOption(option.id, event.target.value)}
                >
                  <option value="" disabled>
                    {persian ? "انتخاب کنید" : "Select an option"}
                  </option>
                  {option.values.map(({ id, value }) => (
                    <option key={id} value={value}>
                      {value}
                    </option>
                  ))}
                </Select>
              </label>
            ))}
          </div>
          {!variant && isAvailable && (
            <p className="text-sm text-neutral-500">
              {persian ? "برای هر ویژگی یک گزینه انتخاب کنید." : "Choose an option for each field."}
            </p>
          )}
          {variant?.stock === 0 && (
            <p role="status">{persian ? "این گزینه موجود نیست." : "This option is out of stock."}</p>
          )}
        </div>
      )}
      <div className="flex flex-wrap gap-3">
        <div className="grid grow">
          {userId ? (
            error ? (
              <div role="alert">
                <p>{persian ? "سبد خرید بارگیری نشد." : "Your cart couldn't be loaded."}</p>
                <button
                  className="action secondary mt-2"
                  type="button"
                  disabled={busy}
                  onClick={() => refetch()}
                >
                  {persian ? "تلاش دوباره" : "Try again"}
                </button>
              </div>
            ) : inCart ? (
              <CounterSection
                disabled={busy}
                cartProducts={cartProducts}
                variantId={variant.id}
                locale={locale}
              />
            ) : (
              <button type="submit" className="action" disabled={!canAdd} aria-busy={isPending}>
                <FiShoppingBag />
                {isAvailable
                  ? persian
                    ? "افزودن به سبد"
                    : "Add to cart"
                  : persian
                    ? "ناموجود"
                    : "Out of stock"}
              </button>
            )
          ) : (
            <Link
              href={authPath("/login", productPath(product.id, locale) + query, locale)}
              className="action"
            >
              <FiLogIn />
              {persian ? "ابتدا وارد شوید" : "First log in"}
            </Link>
          )}
        </div>
        <ShareButton title={title} locale={locale} />
      </div>
      {userId && <FavoriteButton userId={userId} productId={product.id} locale={locale} />}
    </form>
  );
}
export default InformationSection;
