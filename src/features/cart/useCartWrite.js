import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-toastify";
import { useGetUser } from "../../hooks/useGetUser";
import { sessionGeneration } from "../../services/authSession";
import {
  addItemToCartApi,
  removeItemToCartApi,
  updateProductCountFromCart,
  clearUserCart,
} from "../../services/cartApi";
import { cartAmount, lineAmount } from "../../utils/money";
import { saveGuest } from "../../services/guestCart";

const actions = {
  add: addItemToCartApi,
  remove: removeItemToCartApi,
  update: updateProductCountFromCart,
  clear: clearUserCart,
};

// Pending changes are absolute overlays. Removing a failed mutation reveals the last confirmed cart.
export function projectCart(cart, { action, variantId, quantity, item }) {
  if (!cart || action === "clear") return cart;
  let cartItems = cart.cartItems;
  if (action === "remove") cartItems = cartItems.filter((row) => row.variantId !== variantId);
  else if (action === "add" && !cartItems.some((row) => row.variantId === variantId))
    cartItems = [...cartItems, item];
  else if (action === "update")
    cartItems = cartItems.map((row) =>
      row.variantId === variantId
        ? {
            ...row,
            quantity,
            lineTotal: lineAmount(row.netUnitPrice, quantity),
            isAvailable: (row.isAvailable || row.quantity > row.stock) && row.stock >= quantity,
          }
        : row,
    );
  return { ...cart, cartItems, total: cartAmount(cartItems) };
}

export function useCartWrite(locale) {
  const client = useQueryClient();
  const { user } = useGetUser();
  const userId = user?.id ?? null;
  const queryKey = ["cart", userId];
  const generation = sessionGeneration();
  const current = () =>
    generation === sessionGeneration() && (client.getQueryData(["user"])?.id ?? null) === userId;
  const { mutate, isPending } = useMutation({
    mutationKey: ["cart", "write", userId],
    scope: { id: "cart:" + userId },
    mutationFn: async (change) => {
      if (!current()) throw new Error("Session changed");
      if (userId) return actions[change.action](change);
      return saveGuest(projectCart(client.getQueryData(queryKey), change));
    },
    onSuccess: async (cart, change) => {
      await client.cancelQueries({ queryKey });
      if (!current()) return;
      client.setQueryData(queryKey, cart);
      if (change.action === "clear" && userId) await client.invalidateQueries({ queryKey });
      if (change.action === "add")
        toast.success(locale === "fa" ? "به سبد خرید اضافه شد." : "Added to cart.");
    },
    onError: () => {
      if (!current()) return;
      toast.error(locale === "fa" ? "تغییر سبد خرید ذخیره نشد." : "Could not save your cart change.");
      if (userId) return client.invalidateQueries({ queryKey });
    },
  });
  return { mutate, isPending };
}
