export interface DialogOptions {
  title: string;
  description?: string;
  status?: "success" | "warning" | "error" | "question" | "info";
  confirmation?: boolean;
  destructive?: boolean;
  confirmLabel?: string;
  cancelLabel?: string;
}
type DialogRequest = { options: DialogOptions; resolve: (value: boolean) => void };
// Requests are queued so concurrent mutations never overwrite another dialog.
let requests: DialogRequest[] = [];
const listeners = new Set<() => void>();
const notify = () => listeners.forEach((listener) => listener());

/** Show a project dialog. Resolves true on confirmation, false on dismissal. */
export function showDialog(options: DialogOptions) {
  return new Promise<boolean>((resolve) => {
    requests = [...requests, { options, resolve }];
    notify();
  });
}

export const dialogStore = {
  subscribe(listener: () => void) {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },
  getSnapshot: () => requests[0] ?? null,
  cancelAll() {
    const pending = requests;
    requests = [];
    for (const request of pending) request.resolve(false);
    notify();
  },
  settle(request: DialogRequest, confirmed: boolean) {
    if (requests[0] !== request) return;
    requests = requests.slice(1);
    request.resolve(confirmed);
    notify();
  },
};
