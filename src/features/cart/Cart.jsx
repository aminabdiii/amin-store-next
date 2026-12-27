import { Button, Skeleton } from "@mui/material";

import {
  HiOutlineCreditCard,
  HiOutlineShoppingBag,
  HiTrash,
} from "react-icons/hi2";
import { FaDollarSign } from "react-icons/fa6";
import QueryError from "../../ui/QueryError";
import { productPath } from "../../routing/paths";
import { useGetUser } from "../../hooks/useGetUser";
import { useGetUserCartItems } from "./useGetUserCartItems";
import { useDeleteFromCart } from "./useDeleteFromCart";
import { useInsertUserPurchases } from "./useInsertUserPurchases";
import { useClearUserCart } from "./useClearUserCart";
import { checkoutKey } from "../../utils/checkout";
import { formatMoney } from "../../utils/money";
import { catalogMoney } from "../products/catalog-copy";
import TopBarTitle from "./TopBarTitle";
import CounterSection from "../detailsProduct/CounterSection";
import Image from "./Image";
import ImageContainer from "./ImageContainer";
import ProductContainer from "./ProductContainer";
import PriceSection from "./PriceSection";
import ProductTitleLink from "./ProductTitleLink";
import CartSection from "./CartSection";
import EmptyCart from "./EmptyCart";
import { showDialog } from "../../ui/dialogs/dialogService";
function Cart({ locale }) {
  const {
    cartProducts,
    isLoading,
    error: cartError,
    refetch: refetchCart,
  } = useGetUserCartItems();
  const {
    user,
    isLoading: gettingUser,
    error: userError,
    refetch: refetchUser,
  } = useGetUser();
  const { removeFromCartById, isPending: removing } = useDeleteFromCart();
  const { insertPurchases, isPending: checkingOut } = useInsertUserPurchases(locale);
  const { clearCart, isPending: clearing } = useClearUserCart();
  const persian = locale === "fa";
  if (userError) return <QueryError onRetry={refetchUser} locale={locale} />;
  if (cartError) return <QueryError onRetry={refetchCart} locale={locale} />;
  if (isLoading || gettingUser)
    return (
      <section className="mx-auto my-5 max-w-7xl p-3">
        <Skeleton variant="rounded" height={400} />
      </section>
    );
  if (!user) return null;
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
        <Button
          onClick={() => clearCart()}
          disabled={clearing}
          variant="contained"
        >
          {persian ? "خالی کردن سبد خرید" : "Clear saved cart"}
        </Button>
      </section>
    );
  if (!cartItems.length) return <EmptyCart className="min-h-[35rem]" locale={locale} />;
  function remove(variantId) {
    showDialog({
      title: persian ? "این محصول از سبد خرید حذف شود؟" : "Remove this item from your cart?",
      status: "warning",
      confirmation: true,
      destructive: true,
      confirmLabel: persian ? "حذف" : "Remove",
      cancelLabel: persian ? "انصراف" : "Cancel",
    }).then((result) => {
      if (result) removeFromCartById({ variantId });
    });
  }
  const unavailable = cartItems.some((item) => !item.isAvailable);
  return (
    <section className="mx-auto my-5 flex max-w-7xl flex-col gap-5 px-3 md:flex-row md:justify-between">
      <CartSection>
        <TopBarTitle
          title={persian ? "سبد خرید" : "shopping cart"}
          icon={<HiOutlineShoppingBag size={30} />}
        />
        <div className="flex min-h-[40vh] flex-col gap-3 divide-y border">
          {cartItems.map((item) => (
            <ProductContainer key={item.variantId}>
              <ImageContainer>
                <Image
                  src={item.imageUrl}
                  alt={item.title}
                  path={productPath(item.productId, locale)}
                />
                <CounterSection
                  cartProducts={cartProducts}
                  variantId={item.variantId}
                  locale={locale}
                />
              </ImageContainer>
              <div className="flex h-full flex-grow flex-col gap-3 pe-3">
                <ProductTitleLink
                  title={item.title}
                  path={productPath(item.productId, locale)}
                />
                <PriceSection
                  quantity={item.quantity}
                  price={item.price}
                  netUnitPrice={item.netUnitPrice}
                  discount={item.discount}
                  locale={locale}
                />
                <div className="text-sm">
                  {Object.entries(item.options).map(([name, value]) => (
                    <p key={name}>
                      {name}: <strong>{value}</strong>
                    </p>
                  ))}
                </div>
                <p className="font-semibold">
                  {persian ? `جمع محصول: ${catalogMoney(item.lineTotal, locale)}` : `Line total: ${formatMoney(item.lineTotal)} ${currency}`}
                </p>
                {!item.isAvailable && (
                  <p role="alert" className="text-red-600">
                    {persian ? "این محصول به تعداد انتخاب‌شده موجود نیست. تعداد را کم کنید یا آن را حذف کنید."
                      : "This item is unavailable in the selected quantity. Reduce its quantity or remove it."}
                  </p>
                )}
                <Button
                  onClick={() => remove(item.variantId)}
                  disabled={removing || checkingOut}
                  size="small"
                  variant="contained"
                  color="error"
                  className="!mt-2 !self-end !font-montserrat"
                  startIcon={<HiTrash />}
                >
                  {persian ? "حذف" : "Delete"}
                </Button>
              </div>
            </ProductContainer>
          ))}
        </div>
      </CartSection>
      <div className="sticky top-[100px] h-full basis-full md:basis-1/3 md:self-start">
        <TopBarTitle
          title={persian ? "اطلاعات سفارش" : "Order information"}
          icon={<HiOutlineCreditCard size={30} />}
        />
        <div className="border px-3 py-5">
          <div className="flex items-center justify-between text-gray-950">
            <h4 className="text-xl font-semibold">{persian ? "مبلغ کل" : "Total"}</h4>
            <span className="flex items-center gap-1 text-2xl font-bold">
              {persian ? catalogMoney(total, locale) : formatMoney(total)}
              {!persian && <FaDollarSign size={18} />}
            </span>
          </div>
          <p className="mt-3 text-sm text-neutral-500">
            {persian ? "تخفیف‌ها اعمال شده‌اند. مبلغی دریافت نشده است."
              : `${currency} · Discounts included. Payment has not been collected.`}
          </p>
          <Button
            onClick={() =>
              insertPurchases({
                idempotencyKey: checkoutKey(user.id, cartItems),
                userId: user.id,
              })
            }
            disabled={checkingOut || unavailable}
            variant="contained"
            className="!mt-5 w-full !rounded-full !bg-green-400 !font-montserrat"
          >
            {checkingOut ? (persian ? "در حال ثبت سفارش…" : "Placing order…") : (persian ? "ثبت سفارش" : "Complete Purchase")}
          </Button>
        </div>
      </div>
    </section>
  );
}
export default Cart;
