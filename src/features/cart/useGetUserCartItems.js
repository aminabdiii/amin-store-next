import { useIsMutating, useQuery } from "@tanstack/react-query";
import { getUserCartItems } from "../../services/cartApi";
import { finishCheckout } from "../../utils/checkout";
import { useGetUser } from "../../hooks/useGetUser";

export function useGetUserCartItems() {
  const { user } = useGetUser();

  const writing = useIsMutating({ mutationKey: ["cart"] }) > 0;
  const {
    isFetching,
    data: cartProducts,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ["cart", user?.id],
    enabled: !!user?.id,
    queryFn: async () => {
      const cart = await getUserCartItems();
      // An empty server cart ends a lost checkout attempt, even if a future order is identical.
      if (!cart.cartItems.length) finishCheckout(user.id);
      return cart;
    },
  });

  return { cartProducts, busy: writing || isFetching, isLoading, error, refetch };
}
