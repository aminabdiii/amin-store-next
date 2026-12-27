"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useEffect, useState, type ReactNode } from "react";
import { ToastContainer } from "react-toastify";
import { bindAuthCache } from "@/services/authCache";
import DialogHost from "@/ui/dialogs/DialogHost";

import "react-toastify/dist/ReactToastify.css";

export default function Providers({ children, locale }: { children: ReactNode; locale: "en" | "fa" }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: { retry: false, networkMode: "always" },
          mutations: { retry: false, networkMode: "always" },
        },
      }),
  );
  useEffect(() => bindAuthCache(queryClient), [queryClient]);

  return (
    <QueryClientProvider client={queryClient}>
      {children}
      <DialogHost locale={locale} />
      <ToastContainer
        autoClose={3000}
        closeButton
        stacked
        rtl={locale === "fa"}
        position={locale === "fa" ? "top-left" : "top-right"}
      />
    </QueryClientProvider>
  );
}
