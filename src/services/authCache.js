import { AUTH_EVENT } from "./authSession";
import { guestKey } from "./guestCart";
const privateKeys = new Set([
  "cart",
  "purchases",
  "allPurchases",
  "allUser",
  "userRole",
  "comments",
  "admin-products",
]);
export function bindAuthCache(client) {
  const onChange = () => {
    client.cancelQueries({
      predicate: (query) => query.queryKey[0] === "user" || privateKeys.has(query.queryKey[0]),
    });
    client.removeQueries({
      predicate: (query) => privateKeys.has(query.queryKey[0]),
    });
    client.setQueryData(["user"], null);
    client.invalidateQueries({ queryKey: ["user"] });
  };
  window.addEventListener(AUTH_EVENT, onChange);
  const onStorage = (event) => {
    if (event.key === guestKey || event.key === null) client.invalidateQueries({ queryKey: ["cart", null] });
  };
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener(AUTH_EVENT, onChange);
    window.removeEventListener("storage", onStorage);
  };
}
