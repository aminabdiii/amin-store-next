import type { QueryClient } from "@tanstack/react-query";
import { AUTH_EVENT } from "./authSession";
import { guestKey } from "./guestCart";
const privateKeys = new Set<unknown>(["cart", "purchases", "admin", "userRole", "comments"]);
export function bindAuthCache(client: QueryClient) {
  const onChange = () => {
    try {
      for (const key of Object.keys(sessionStorage)) {
        if (key.startsWith("panel-search.")) sessionStorage.removeItem(key);
      }
    } catch {
      /* Storage may be disabled. */
    }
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
  const onStorage = (event: StorageEvent) => {
    if (event.key === guestKey || event.key === null) client.invalidateQueries({ queryKey: ["cart", null] });
  };
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener(AUTH_EVENT, onChange);
    window.removeEventListener("storage", onStorage);
  };
}
