import { useEffect, useRef } from "react";
import {
  Button,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
} from "@mui/material";
import { AddShoppingCart, Login, Share } from "@mui/icons-material";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { authPath, productPath } from "../../routing/paths";
import LanguageLink from "../../ui/LanguageLink";
import { useUpdateProductView } from "./useUpdateProductView";
import { useAddItemToCart } from "../cart/useAddItemToCart";
import { useGetUserCartItems } from "../cart/useGetUserCartItems";
import { selectVariant } from "../../utils/variants";
import DescriptionSection from "./DescriptionSection";
import PriceSection from "./PriceSection";
import CounterSection from "./CounterSection";
import TitleProduct from "./TitleProduct";
function InformationSection({ product, userId, locale }) {
  const {
    discount,
    price,
    title,
    description,
    options = [],
    variants = [],
    isAvailable,
  } = product;
  const persian = locale === "fa";
  const otherLocale = persian ? "en" : "fa";
  const search = useSearchParams();
  const query = search.size ? `?${search}` : "";
  const { addToCart, isPending } = useAddItemToCart(locale);
  const { cartProducts, isLoading } = useGetUserCartItems();
  const { productViewUpdater } = useUpdateProductView();
  const viewedId = useRef();
  useEffect(() => {
    if (viewedId.current !== product.id) {
      viewedId.current = product.id;
      productViewUpdater();
    }
  }, [product.id, productViewUpdater]);
  const selection = Object.fromEntries(options.flatMap(({ id, name, values }) => {
    const value = search.get(`option-${id}`);
    return values.some((option) => option.value === value) ? [[name, value]] : [];
  }));
  function selectOption(id, value) {
    const url = new URL(window.location.href);
    url.searchParams.set(`option-${id}`, value);
    window.history.replaceState(null, "", url);
  }
  const variant = selectVariant(variants, selection);
  const inCart =
    variant &&
    cartProducts?.cartItems.some((item) => item.variantId === variant.id);
  const canAdd = isAvailable && variant?.stock > 0;
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        if (canAdd) addToCart({ variantId: variant.id, quantity: 1 });
      }}
      className="flex h-full w-full flex-col gap-5 md:flex-grow md:justify-between md:gap-6"
    >
      <div className="flex flex-col gap-12">
        <div className="flex flex-col gap-6">
          <div className="flex items-start justify-between gap-3">
            <TitleProduct>{title}</TitleProduct>
            <LanguageLink locale={otherLocale} href={productPath(product.id, otherLocale) + query} />
          </div>
          <PriceSection discount={discount} price={price} locale={locale} />
          <div className="flex flex-col gap-3">
            <h4 className="font-bold">{persian ? "انتخاب گزینه‌ها" : "Choosing"}</h4>
            <div className="grid w-full grid-cols-1 gap-5 450:grid-cols-2 md:grid-cols-1 md:gap-6 lg:grid-cols-2">
              {options.map((option) => (
                <FormControl key={option.id} size="small" color="secondary">
                  <InputLabel id={`option-${option.id}`}>
                    {option.name}
                  </InputLabel>
                  <Select
                    labelId={`option-${option.id}`}
                    label={option.name}
                    value={selection[option.name] || ""}
                    disabled={!isAvailable}
                    onChange={(event) => selectOption(option.id, event.target.value)}
                  >
                    {option.values.map((value) => (
                      <MenuItem key={value.id} value={value.value}>
                        {value.value}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              ))}
            </div>
            {!variant && options.length > 0 && (
              <p className="text-sm text-neutral-500">
                {persian ? "برای هر ویژگی یک گزینه انتخاب کنید." : "Choose an option for each field."}
              </p>
            )}
            {variant?.stock === 0 && (
              <p role="status">{persian ? "این گزینه موجود نیست." : "This option is out of stock."}</p>
            )}
          </div>
        </div>
        <DescriptionSection>{description}</DescriptionSection>
      </div>
      <div className="grid grid-cols-1 gap-3 vxs:grid-cols-2 md:grid-cols-1 850:grid-cols-2">
        <Button
          type="button"
          variant="contained"
          className="!bg-violet-500 !font-montserrat"
          startIcon={<Share />}
          onClick={() => navigator.share?.({ url: location.href })}
        >
          {persian ? "اشتراک‌گذاری" : "share"}
        </Button>
        {userId ? (
          inCart ? (
            <CounterSection
              cartProducts={cartProducts}
              variantId={variant.id}
              locale={locale}
            />
          ) : (
            <Button
              type="submit"
              variant="contained"
              className="!bg-green-400 !font-montserrat"
              disabled={isPending || isLoading || !canAdd}
              startIcon={<AddShoppingCart />}
            >
              {isAvailable ? (persian ? "افزودن به سبد" : "Add to cart") : (persian ? "ناموجود" : "Out of stock")}
            </Button>
          )
        ) : (
          <Link
            href={authPath("/login", productPath(product.id, locale) + query, locale)}
            className="flex items-center justify-center gap-2 rounded bg-green-400 p-3 font-medium text-white"
          >
            <Login size={20} />
            {persian ? "ابتدا وارد شوید" : "First log in"}
          </Link>
        )}
      </div>
    </form>
  );
}
export default InformationSection;
