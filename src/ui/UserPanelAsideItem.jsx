import Link from "next/link";
import { usePathname } from "next/navigation";
import { AdminPanelSettingsOutlined } from "@mui/icons-material";
import { panelPath } from "../routing/paths";

export default function UserPanelAsideItem({ path, children, type = "user", onClick, mobile = false }) {
  const href = panelPath(path);
  const isActive = usePathname() === href;
  const isAdmin = type === "admin";
  const spacing = mobile ? "p-2.5 text-sm xxs:text-base xs:p-3.5" : "p-2 xs:p-3 850:text-base";
  return (
    <li>
      <Link
        href={href}
        aria-current={isActive ? "page" : undefined}
        onClick={onClick}
        className={`flex flex-wrap items-center rounded-xl ${spacing} ${isAdmin ? "justify-between gap-2" : "gap-3"} ${isActive ? "bg-violet-500 text-white" : "bg-white text-black"}`}
      >
        {isAdmin ? (
          <>
            <span className="flex items-center gap-3">{children}</span>
            <AdminPanelSettingsOutlined className={isActive ? "text-white" : "text-neutral-500"} />
          </>
        ) : children}
      </Link>
    </li>
  );
}
