import type { CartChange } from "../cart/useCartWrite";
import type { Cart } from "@/lib/contracts";
import type { Locale } from "@/routing/paths";
import { HiMinus, HiPlus, HiTrash } from "react-icons/hi2";

function CounterSection({
  cartProducts,
  variantId,
  locale = "en",
  disabled = false,
  onRemove,
  mutate,
}: {
  cartProducts: Cart | undefined;
  variantId: number;
  locale?: Locale;
  disabled?: boolean;
  onRemove?: () => void;
  mutate: (change: CartChange) => void;
}) {
  const item = cartProducts?.cartItems.find((row) => row.variantId === variantId);
  if (!item) return null;
  const persian = locale === "fa";
  const decrease = persian ? "کاهش تعداد" : "Decrease quantity";
  const remove = persian ? "حذف از سبد" : "Remove item";
  return (
    <div className="flex min-h-12 items-center justify-between rounded-full border">
      <button
        type="button"
        disabled={disabled || (item.quantity > 1 && !item.stock)}
        className="icon-btn disabled:opacity-40"
        aria-label={item.quantity > 1 ? decrease : remove}
        onClick={() =>
          item.quantity > 1
            ? mutate({
                action: "update",
                variantId,
                quantity: Math.min(item.quantity - 1, item.stock),
              })
            : onRemove
              ? onRemove()
              : mutate({ action: "remove", variantId })
        }
      >
        {item.quantity > 1 ? <HiMinus size={20} /> : <HiTrash size={20} />}
      </button>
      <span className="px-2 font-semibold">{item.quantity.toLocaleString(locale)}</span>
      <button
        type="button"
        disabled={disabled || item.quantity >= Math.min(item.stock, 10000)}
        className="icon-btn disabled:opacity-40"
        aria-label={persian ? "افزایش تعداد" : "Increase quantity"}
        onClick={() => mutate({ action: "update", variantId, quantity: item.quantity + 1 })}
      >
        <HiPlus size={20} />
      </button>
    </div>
  );
}
export default CounterSection;
