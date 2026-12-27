"use client";

import { useGetUser } from "../../../hooks/useGetUser";
import { useGetUserCartItems } from "../../cart/useGetUserCartItems";
import AccountDetails from "./AccountDetails";

export default function AccountRoute() {
  const { user } = useGetUser();
  const { cartProducts } = useGetUserCartItems();
  if (!user) return null;
  return <AccountDetails user={user} cartItemsLength={cartProducts?.cartItems.length ?? 0} />;
}
