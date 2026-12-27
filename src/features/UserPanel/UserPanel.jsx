"use client";
import Select from "@/ui/Select";
import { Suspense } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  FiBookOpen,
  FiHeart,
  FiLogOut,
  FiMessageSquare,
  FiPackage,
  FiShoppingBag,
  FiShoppingCart,
  FiUser,
  FiUsers,
} from "react-icons/fi";
import ContentBoundary from "../../ui/ContentBoundary";
import Preferences from "../../ui/Preferences";
import Logo from "../../ui/Logo";
import PageLoader from "../../ui/PageLoader";
import QueryError from "../../ui/QueryError";
import { showDialog } from "../../ui/dialogs/dialogService";
import { useGetUserRole } from "../../hooks/useGetUserRole";
import { panelPath } from "../../routing/paths";
import { useLogout } from "./useLogout";

const account = [
  { path: "accountDetails", title: "Account details", icon: FiUser },
  { path: "purchases", title: "Purchase history", icon: FiShoppingBag },
  { path: "favoriteList", title: "Favorites", icon: FiHeart },
];
const management = [
  { path: "users", title: "Users", icon: FiUsers },
  { path: "products", title: "Products", icon: FiPackage },
  { path: "articles", title: "Articles", icon: FiBookOpen },
  { path: "allPurchases", title: "Orders", icon: FiShoppingCart },
  { path: "comments", title: "Comments", icon: FiMessageSquare },
];

export default function UserPanel({ children }) {
  const { userRole, isLoading, error, refetch } = useGetUserRole();
  const { logout, isLogOuting } = useLogout();
  const pathname = usePathname();
  const router = useRouter();
  if (isLoading) return <PageLoader />;
  if (error) return <QueryError onRetry={refetch} />;
  const admin = userRole?.role === "ADMIN";
  const pages = admin ? [...account, ...management] : account;
  const current = management.find((item) => panelPath(item.path) === pathname);
  async function handleLogout() {
    const confirmed = await showDialog({
      title: "Are you sure you want to log out?",
      status: "warning",
      confirmation: true,
      confirmLabel: "Log out",
    });
    if (confirmed) logout();
  }
  return (
    <Suspense fallback={<PageLoader />}>
      <header className="store-header">
        <div className="shell header-inner">
          <Logo />
          <div className="header-actions">
            <Preferences locale="en" />
            <Link href="/cart" className="icon-btn" aria-label="Shopping cart">
              <FiShoppingBag size={21} />
            </Link>
            <button
              type="button"
              className="icon-btn"
              title="Logout"
              aria-label="Logout"
              disabled={isLogOuting}
              onClick={handleLogout}
            >
              <FiLogOut size={21} />
            </button>
          </div>
        </div>
      </header>
      <div className="shell page-content grid items-start gap-7 md:grid-cols-[12.5rem_minmax(0,1fr)] lg:gap-16">
        <nav aria-label="Account" className="md:sticky md:top-28">
          <Select
            aria-label="Account page"
            className="font-medium md:hidden"
            value={pathname}
            onChange={(event) => router.push(event.target.value)}
          >
            {pages.map(({ path, title }) => (
              <option key={path} value={panelPath(path)}>
                {title}
              </option>
            ))}
          </Select>
          <ul className="hidden space-y-1 md:block">
            {pages.map(({ path, title, icon: Icon }) => (
              <li key={path}>
                {path === "users" && (
                  <p className="mb-3 mt-6 border-t px-3 pt-6 text-xs font-semibold uppercase tracking-wide text-[var(--muted)]">
                    Management
                  </p>
                )}
                <Link
                  href={panelPath(path)}
                  aria-current={pathname === panelPath(path) ? "page" : undefined}
                  className="flex items-center gap-3 rounded-xl px-3 py-3.5 text-sm font-medium hover:bg-[var(--soft)] aria-[current=page]:bg-[var(--soft)] aria-[current=page]:font-bold"
                >
                  <Icon size={19} />
                  {title}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="min-w-0">
          {admin && current && <h1 className="page-title mb-7">{current.title}</h1>}
          <ContentBoundary>{children}</ContentBoundary>
        </div>
      </div>
    </Suspense>
  );
}
