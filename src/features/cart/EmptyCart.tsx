import type { Locale } from "@/routing/paths";
import { FiShoppingBag } from "react-icons/fi";
import Link from "next/link";
import { catalogPath } from "../../routing/paths";
export default function EmptyCart({ locale = "en" }: { locale?: Locale }) {
  return (
    <section className="empty-state shell my-10 min-h-80">
      <FiShoppingBag aria-hidden />
      <h2>{locale === "fa" ? "سبد خرید شما خالی است" : "Your cart is empty"}</h2>
      <Link className="action" href={catalogPath(locale)}>
        {locale === "fa" ? "صفحهٔ محصولات" : "Browse products"}
      </Link>
    </section>
  );
}
