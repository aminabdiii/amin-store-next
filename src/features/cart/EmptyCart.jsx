import { ArrowCircleRight } from "@mui/icons-material";
import Link from "next/link";
import { catalogPath } from "../../routing/paths";

function EmptyCart({ className, locale = "en" }) {
  return (
    <section
      className={`mx-auto my-5 flex max-w-7xl flex-col items-center justify-center gap-10 border bg-gray-50 px-3 font-medium capitalize ${className}`}
    >
      <img
        src="/empty-cart.png"
        alt=""
        className="w-10/12 max-w-[280px]"
      />
      <h3 className="text-lg xxs:text-xl vxs:text-2xl">
        {locale === "fa" ? "سبد خرید شما خالی است" : "your shopping cart is empty"}
      </h3>
      <Link
        href={catalogPath(locale)}
        className="rounded-full bg-violet-500 p-3 text-base text-white xxs:text-lg vxs:text-xl"
      >
        {locale === "fa" ? "صفحهٔ محصولات" : "products page"} <ArrowCircleRight className="rtl:rotate-180" />
      </Link>
    </section>
  );
}

export default EmptyCart;
