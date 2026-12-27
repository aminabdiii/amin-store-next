"use client";

import { AppRouterCacheProvider } from "@mui/material-nextjs/v16-appRouter";
import { createTheme, ThemeProvider } from "@mui/material/styles";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useEffect, useState, type ReactNode } from "react";
import { ToastContainer } from "react-toastify";
import { bindAuthCache } from "@/services/authCache";
import DialogHost from "@/ui/dialogs/DialogHost";
import type { Locale } from "@/routing/paths";
import "react-toastify/dist/ReactToastify.css";

const persianTheme = createTheme({ typography: { fontFamily: "var(--font-store)" } });

export default function Providers({ children, locale }: { children: ReactNode; locale: Locale }) {
  const [queryClient] = useState(() => new QueryClient({
    defaultOptions: {
      queries: { retry: false, networkMode: "always" },
      mutations: { retry: false, networkMode: "always" },
    },
  }));
  useEffect(() => bindAuthCache(queryClient), [queryClient]);

  const content = (
    <>
      {children}
      <DialogHost />
      <ToastContainer autoClose={3000} closeButton stacked />
    </>
  );

  return (
    <AppRouterCacheProvider>
      <QueryClientProvider client={queryClient}>
        {locale === "fa" ? <ThemeProvider theme={persianTheme}>{content}</ThemeProvider> : content}
      </QueryClientProvider>
    </AppRouterCacheProvider>
  );
}
