"use client";

import { AppRouterCacheProvider } from "@mui/material-nextjs/v16-appRouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useEffect, useState, type ReactNode } from "react";
import { ToastContainer } from "react-toastify";
import { bindAuthCache } from "@/services/authCache";
import DialogHost from "@/ui/dialogs/DialogHost";
import "react-toastify/dist/ReactToastify.css";

export default function Providers({ children }: { children: ReactNode }) {
  const [queryClient] = useState(() => new QueryClient({
    defaultOptions: {
      queries: { retry: false, networkMode: "always" },
      mutations: { retry: false, networkMode: "always" },
    },
  }));
  useEffect(() => bindAuthCache(queryClient), [queryClient]);

  return (
    <AppRouterCacheProvider>
      <QueryClientProvider client={queryClient}>
        {children}
        <DialogHost />
        <ToastContainer autoClose={3000} closeButton stacked />
      </QueryClientProvider>
    </AppRouterCacheProvider>
  );
}
