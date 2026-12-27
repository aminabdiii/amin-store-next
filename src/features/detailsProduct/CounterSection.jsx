import { HiMinus, HiPlus, HiTrash } from "react-icons/hi2";
import Spinner from "@/ui/Spinner";
import { useUpdateProductCountFromCart } from "../cart/useUpdateProductCountFromCart";
import { useDeleteFromCart } from "../cart/useDeleteFromCart";
function CounterSection({ cartProducts, variantId, locale = "en", disabled = false, onRemove }) {
  const item = cartProducts?.cartItems.find((row) => row.variantId === variantId);
  const { countUpdater, isPending: updating } = useUpdateProductCountFromCart(locale);
  const { removeFromCartById, isPending: removing } = useDeleteFromCart(locale);
  if (!item) return null;
  const loading = updating || removing;
  const persian = locale === "fa";
  const decrease = persian ? "کاهش تعداد" : "Decrease quantity";
  const remove = persian ? "حذف از سبد" : "Remove item";
  return (
    <div className="flex min-h-12 items-center justify-between rounded-full border">
      <button
        type="button"
        disabled={disabled || loading || (item.quantity > 1 && !item.stock)}
        className="icon-btn disabled:opacity-40"
        aria-label={item.quantity > 1 ? decrease : remove}
        onClick={() =>
          item.quantity > 1
            ? countUpdater({ variantId, quantity: Math.min(item.quantity - 1, item.stock) })
            : onRemove
              ? onRemove()
              : removeFromCartById({ variantId })
        }
      >
        {item.quantity > 1 ? <HiMinus size={20} /> : <HiTrash size={20} />}
      </button>
      <span className="px-2 font-semibold">
        {loading ? <Spinner /> : item.quantity.toLocaleString(locale)}
      </span>
      <button
        type="button"
        disabled={disabled || loading || item.quantity >= Math.min(item.stock, 10000)}
        className="icon-btn disabled:opacity-40"
        aria-label={persian ? "افزایش تعداد" : "Increase quantity"}
        onClick={() => countUpdater({ variantId, quantity: item.quantity + 1 })}
      >
        <HiPlus size={20} />
      </button>
    </div>
  );
}
export default CounterSection;
