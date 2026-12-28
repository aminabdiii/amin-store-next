import { ApiError } from "@/lib/api-error";
import type { Locale } from "@/routing/paths";
import PageLoader from "../../ui/PageLoader";
import Link from "next/link";
import ProductImage from "../../ui/ProductImage";
import QueryError from "../../ui/QueryError";
import { authPath, cartPath, productPath, purchasesPath } from "../../routing/paths";
import { useGetUser } from "../../hooks/useGetUser";
import { useGetUserCartItems } from "./useGetUserCartItems";
import { useCartWrite } from "./useCartWrite";
import { useInsertUserPurchases } from "./useInsertUserPurchases";

import { checkoutKey } from "../../utils/checkout";
import { formatMoney } from "../../utils/money";
import { catalogMoney } from "../products/catalog-copy";
import CounterSection from "../detailsProduct/CounterSection";
import EmptyCart from "./EmptyCart";
import { showDialog } from "../../ui/dialogs/dialogService";

function Cart({ locale }: { locale: Locale }) {
  const {
    cartProducts,
    busy,
    itemBusy,
    isLoading,
    error: cartError,
    refetch: refetchCart,
  } = useGetUserCartItems();
  const { user, isLoading: gettingUser, error: userError, refetch: refetchUser } = useGetUser();
  const { mutate } = useCartWrite(locale);
  const { insertPurchases, isPending: checkingOut, error: checkoutError } = useInsertUserPurchases(locale);

  const persian = locale === "fa";
  if (userError) return <QueryError onRetry={refetchUser} locale={locale} />;
  if (cartError) return <QueryError onRetry={refetchCart} locale={locale} />;
  if (isLoading || gettingUser) return <PageLoader locale={locale} />;

  if (!cartProducts) return <QueryError onRetry={refetchCart} locale={locale} />;
  const { cartItems, total, requiresResolution, currency } = cartProducts;
  // Ambiguous migrated carts may have no canonical rows; show their resolution action first.
  if (requiresResolution)
    return (
      <section className="mx-auto my-5 max-w-7xl space-y-4 p-5">
        <p role="alert">
          {persian
            ? "برخی از گزینه‌های ذخیره‌شده پیدا نشدند. پیش از سفارش، سبد خرید را خالی کنید و دوباره محصولات را انتخاب کنید."
            : "Some saved cart options could not be matched. Clear this cart and select your items again before ordering."}
        </p>
        <button onClick={() => mutate({ action: "clear" })} disabled={busy} className="action">
          {persian ? "خالی کردن سبد خرید" : "Clear saved cart"}
        </button>
      </section>
    );
  const notice = cartProducts.adjusted && (
    <p role="alert" className="my-4 text-[var(--danger)]">
      {persian
        ? "بعضی کالاها به دلیل محدودیت سبد یا موجودی حذف شدند یا تعدادشان کم شد. سبد را بررسی کنید."
        : "Some items were omitted or reduced due to stock or cart limits. Review your cart."}
    </p>
  );
  if (!cartItems.length)
    return (
      <>
        {notice}
        <EmptyCart locale={locale} />
      </>
    );
  function remove(variantId: number) {
    showDialog({
      title: persian ? "این محصول از سبد خرید حذف شود؟" : "Remove this item from your cart?",
      status: "warning",
      confirmation: true,
      destructive: true,
      confirmLabel: persian ? "حذف" : "Remove",
      cancelLabel: persian ? "انصراف" : "Cancel",
    }).then((result) => {
      if (result) mutate({ action: "remove", variantId });
    });
  }
  const unavailable = cartItems.some((item) => !item.isAvailable);
  return (
    <section className="shell page-content grid items-start gap-8 lg:grid-cols-[minmax(0,1.8fr)_minmax(0,1fr)] lg:gap-16">
      <div className="divide-y border-y">
        {cartItems.map((item) => (
          <article key={item.variantId} className="flex flex-wrap items-start gap-4 py-6 sm:gap-6">
            <Link href={productPath(item.productId, locale)}>
              <ProductImage className="product-shot w-24 sm:w-40" src={item.imageUrl} alt={item.title} />
            </Link>
            <div className="grid min-w-0 flex-1 gap-2">
              <Link
                className="font-semibold hover:underline sm:text-lg"
                href={productPath(item.productId, locale)}
              >
                <bdi>{item.title}</bdi>
              </Link>
              <p className="flex flex-wrap items-baseline gap-x-2 text-sm">
                <span>
                  <bdi dir={persian ? "rtl" : "ltr"}>{catalogMoney(item.netUnitPrice, locale)}</bdi> ×{" "}
                  <bdi>{item.quantity.toLocaleString(locale)}</bdi>
                </span>
                {item.discount > 0 && (
                  <del className="text-[var(--muted)]">{catalogMoney(item.price, locale)}</del>
                )}
              </p>
              <div className="text-sm text-[var(--muted)]">
                {Object.entries(item.options).map(([name, value]) => (
                  <p key={name}>
                    <bdi>{name}</bdi>:{" "}
                    <strong>
                      <bdi>{value}</bdi>
                    </strong>
                  </p>
                ))}
              </div>
              <p className="font-semibold">
                {persian
                  ? `جمع محصول: ${catalogMoney(item.lineTotal, locale)}`
                  : `Line total: ${formatMoney(item.lineTotal)} ${currency}`}
              </p>
              {!item.isAvailable && (
                <p role="alert" className="text-[var(--danger)]">
                  {persian
                    ? "این محصول به تعداد انتخاب‌شده موجود نیست. تعداد را کم کنید یا آن را حذف کنید."
                    : "This item is unavailable in the selected quantity. Reduce its quantity or remove it."}
                </p>
              )}
            </div>
            <div className="flex w-full items-center justify-between gap-2 sm:w-auto sm:flex-col">
              <CounterSection
                mutate={mutate}
                cartProducts={cartProducts}
                variantId={item.variantId}
                locale={locale}
                disabled={itemBusy(item.variantId)}
                onRemove={() => remove(item.variantId)}
              />
              {item.quantity > 1 && (
                <button
                  className="p-3 text-sm font-medium text-[var(--danger)] hover:underline"
                  onClick={() => remove(item.variantId)}
                  disabled={itemBusy(item.variantId)}
                >
                  {persian ? "حذف" : "Remove"}
                </button>
              )}
            </div>
          </article>
        ))}
      </div>
      <aside className="rounded-2xl bg-[var(--soft)] p-6 lg:sticky lg:top-28 lg:p-8">
        {notice}
        <h2 className="mb-6 border-b pb-5 text-xl font-semibold">
          {persian ? "اطلاعات سفارش" : "Order summary"}
        </h2>
        <div className="flex items-center justify-between text-[var(--ink)]">
          <h4 className="text-xl font-semibold">{persian ? "مبلغ کل" : "Total"}</h4>
          <span className="flex items-center gap-1 text-2xl font-bold">{catalogMoney(total, locale)}</span>
        </div>
        <p className="mt-3 text-sm text-[var(--muted)]">
          {persian
            ? "تخفیف‌ها اعمال شده‌اند. مبلغی دریافت نشده است."
            : `${currency} · Discounts included. Payment has not been collected.`}
        </p>
        {checkoutError && (
          <div className="mt-4 space-y-2 text-sm" role="alert">
            <p className="text-[var(--danger)]">
              {checkoutError instanceof ApiError && checkoutError.statusCode === 409
                ? persian
                  ? "سبد خرید تغییر کرده است. موجودی و تعداد را دوباره بررسی کنید."
                  : "Your cart changed. Check the quantities and availability."
                : persian
                  ? "وضعیت سفارش مشخص نیست. پیش از تلاش دوباره، سوابق خرید را بررسی کنید."
                  : "We couldn't confirm your order. Check your purchase history before retrying."}
            </p>
            <Link href={purchasesPath(locale)} className="inline-block py-2 font-semibold underline">
              {persian ? "مشاهدهٔ سوابق خرید" : "View purchase history"}
            </Link>
          </div>
        )}
        {!user ? (
          <Link className="action mt-5 w-full" href={authPath("/login", cartPath(locale), locale)}>
            {persian ? "ورود و ادامه خرید" : "Log in to check out"}
          </Link>
        ) : (
          <button
            onClick={() =>
              insertPurchases({
                idempotencyKey: checkoutKey(user.id, cartItems),
                userId: user.id,
              })
            }
            disabled={busy || unavailable}
            aria-busy={checkingOut}
            className="action mt-5 w-full"
          >
            {checkingOut
              ? persian
                ? "در حال ثبت سفارش…"
                : "Placing order…"
              : persian
                ? "ثبت سفارش"
                : "Complete Purchase"}
          </button>
        )}
      </aside>
    </section>
  );
}
export default Cart;
