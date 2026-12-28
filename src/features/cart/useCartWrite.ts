import type { Locale } from "@/routing/paths";
import type { Cart, CartItem, User } from "@/lib/contracts";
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

export type CartChange =
  | { action: "add"; variantId: number; quantity: number; item: CartItem }
  | { action: "remove"; variantId: number }
  | { action: "update"; variantId: number; quantity: number }
  | { action: "clear"; variantId?: never };
function write(change: CartChange) {
  switch (change.action) {
    case "add":
      return addItemToCartApi(change);
    case "remove":
      return removeItemToCartApi(change);
    case "update":
      return updateProductCountFromCart(change);
    case "clear":
      return clearUserCart();
  }
}

// Pending changes are absolute overlays. Removing a failed mutation reveals the last confirmed cart.
export function projectCart(cart: Cart, change: CartChange) {
  const { action, variantId } = change;
  if (action === "clear") return cart;
  let cartItems = cart.cartItems;
  if (action === "remove") cartItems = cartItems.filter((row) => row.variantId !== variantId);
  else if (action === "add" && !cartItems.some((row) => row.variantId === variantId))
    cartItems = [...cartItems, change.item];
  else if (action === "update") {
    const { quantity } = change;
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
  }
  return { ...cart, cartItems, total: cartAmount(cartItems) };
}

export function useCartWrite(locale: Locale) {
  const client = useQueryClient();
  const { user } = useGetUser();
  const userId = user?.id ?? null;
  const queryKey = ["cart", userId];
  const generation = sessionGeneration();
  const current = () =>
    generation === sessionGeneration() && (client.getQueryData<User>(["user"])?.id ?? null) === userId;
  const { mutate, isPending } = useMutation({
    mutationKey: ["cart", "write", userId],
    scope: { id: "cart:" + userId },
    mutationFn: async (change: CartChange) => {
      if (!current()) throw new Error("Session changed");
      if (userId) return write(change);
      const cart = client.getQueryData<Cart>(queryKey);
      if (!cart) throw new Error("Cart unavailable");
      return saveGuest(projectCart(cart, change));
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
