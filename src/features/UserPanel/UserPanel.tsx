"use client";
import type { IconType } from "react-icons";
import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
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
  FiGrid,
  FiBarChart2,
  FiLayers,
  FiRepeat,
  FiHelpCircle,
  FiTag,
  FiStar,
  FiHome,
  FiArrowUpRight,
} from "react-icons/fi";
import ContentBoundary from "@/ui/ContentBoundary";
import NavigationDrawer from "@/ui/NavigationDrawer";
import Preferences from "@/ui/Preferences";
import Logo from "@/ui/Logo";
import MediaImage from "@/ui/MediaImage";
import { showDialog } from "@/ui/dialogs/dialogService";
import { useGetUser } from "@/hooks/useGetUser";
import { panelPath, cartPath, homePath } from "@/routing/paths";
import { useLogout } from "./useLogout";
import { usePanel } from "./usePanel";
import "@/Styles/panel.css";

const personal = {
  account: { account: FiHome, accountDetails: FiUser, purchases: FiShoppingBag, favoriteList: FiHeart },
};
const management = {
  management: { overview: FiGrid, reports: FiBarChart2 },
  sales: {
    allPurchases: FiShoppingCart,
    products: FiPackage,
    categories: FiLayers,
    inventory: FiRepeat,
    users: FiUsers,
    comments: FiMessageSquare,
  },
  content: { articles: FiBookOpen, brands: FiTag, features: FiStar, faqs: FiHelpCircle },
};

export function PanelIndex() {
  const { user } = useGetUser();
  const { locale } = usePanel();
  const router = useRouter();
  useEffect(() => {
    if (user) router.replace(panelPath(user.role === "ADMIN" ? "overview" : "account", locale));
  }, [router, user, locale]);
  return null;
}

export default function UserPanel({ children }: { children: React.ReactNode }) {
  const { user } = useGetUser();
  const { page, locale, t } = usePanel();
  const { logout, isLogOuting } = useLogout(locale);
  const admin = user?.role === "ADMIN";
  const managing = admin && Object.values(management).some((group) => Object.hasOwn(group, page));
  const groups = managing ? management : personal;
  const section = managing ? t.management : t.account;
  async function handleLogout() {
    if (
      await showDialog({
        title: t.logoutTitle,
        status: "warning",
        confirmation: true,
        confirmLabel: t.logOut,
      })
    )
      logout();
  }
  if (!user || page === "userPanel") return children;
  const navigation = (
    <nav aria-label={section} className="panel-links">
      {Object.entries(groups).map(([label, group]) => (
        <div key={label}>
          <p>{t[label as keyof typeof t]}</p>
          {Object.entries<IconType>(group).map(([key, Icon]) => (
            <Link aria-current={page === key ? "page" : undefined} key={key} href={panelPath(key, locale)}>
              <Icon />
              {t[key as keyof typeof t]}
            </Link>
          ))}
        </div>
      ))}
      {admin && (
        <Link className="panel-switch" href={panelPath(managing ? "account" : "overview", locale)}>
          {managing ? <FiUser /> : <FiGrid />}
          {managing ? t.account : t.management}
          <FiArrowUpRight className="ms-auto" />
        </Link>
      )}
    </nav>
  );
  return (
    <div className="panel">
      <header className="panel-header">
        <div className="panel-inner">
          <div className="flex items-center gap-1">
            <NavigationDrawer label={managing ? t.adminMenu : t.accountMenu} locale={locale}>
              {navigation}
            </NavigationDrawer>
            <Logo locale={locale} />
          </div>
          <div className="header-actions">
            <Preferences locale={locale} />
            <Link
              className="icon-btn"
              href={managing ? homePath(locale) : cartPath(locale)}
              aria-label={managing ? t.store : t.cart}
              title={managing ? t.store : t.cart}
            >
              {managing ? <FiArrowUpRight /> : <FiShoppingBag />}
            </Link>
            <button
              className="icon-btn"
              aria-label={t.logout}
              title={t.logout}
              disabled={isLogOuting}
              onClick={handleLogout}
            >
              <FiLogOut />
            </button>
            <Link className="panel-identity" href={panelPath("accountDetails", locale)}>
              <MediaImage kind="avatar" className="size-9" src={user.avatar?.url} />
              <bdi>{user.fullName}</bdi>
            </Link>
          </div>
        </div>
      </header>
      <div className="panel-inner panel-layout">
        <div className="panel-nav">{navigation}</div>
        <div className="panel-body">
          <ContentBoundary locale={locale}>{children}</ContentBoundary>
        </div>
      </div>
    </div>
  );
}
