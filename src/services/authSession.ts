export const AUTH_EVENT = "amin-store:auth-change";
const key = "amin-store-next.auth-change";
let generation = 0;

export function sessionGeneration() {
  return generation;
}

export function notifySession() {
  generation++;
  window.dispatchEvent(new Event(AUTH_EVENT));
  try {
    localStorage.setItem(key, crypto.randomUUID());
  } catch {
    // The local auth event still works when storage is disabled.
  }
}

if (typeof window !== "undefined") {
  window.addEventListener("storage", (event) => {
    if (event.key === key || event.key === null) {
      generation++;
      window.dispatchEvent(new Event(AUTH_EVENT));
    }
  });
}
