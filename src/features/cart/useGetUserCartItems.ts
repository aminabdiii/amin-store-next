import { useIsMutating, useMutationState, useQuery } from "@tanstack/react-query";
import { finishCheckout } from "../../utils/checkout";
import { useGetUser } from "../../hooks/useGetUser";
import { loadCart } from "../../services/guestCart";
import { type CartChange, projectCart } from "./useCartWrite";

export function useGetUserCartItems() {
  const { user, error: userError, refetch: retryUser } = useGetUser();
  const userId = user?.id ?? null;
  const pending = useMutationState({
    filters: { mutationKey: ["cart", "write", userId], status: "pending" },
    select: (mutation) => mutation.state.variables as CartChange,
  });
  const ordering = useIsMutating({ mutationKey: ["cart"], exact: true }) > 0;
  const { isFetching, data, isLoading, error, refetch } = useQuery({
    queryKey: ["cart", userId],
    staleTime: 30_000,
    enabled: user !== undefined && !userError,
    queryFn: async ({ signal }) => {
      const cart = await loadCart(userId, signal);
      if (userId && !cart.cartItems.length) finishCheckout(userId);
      return cart;
    },
  });
  const cartProducts = data && pending.reduce(projectCart, data);
  const locked = ordering || pending.some((change) => change.action === "clear");
  return {
    cartProducts,
    busy: locked || pending.length > 0 || isFetching,
    itemBusy: (id: number) => locked || pending.some((change) => change.variantId === id),
    isLoading,
    error: userError || error,
    refetch: userError ? retryUser : refetch,
  };
}
