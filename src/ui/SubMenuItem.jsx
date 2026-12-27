import { catalogPath } from "../routing/paths";
import { HiOutlineBadgeCheck } from "react-icons/hi";
import Link from "next/link";
import { useParams } from "next/navigation";
import MediaImage from "./MediaImage";

function SubMenuItem({ subMenu, locale }) {
  const params = useParams();
  const selectedCategory = params.category;

  return (
    <li>
      <Link
        href={catalogPath(locale, subMenu.slug)}
        className="flex items-center gap-2 border-b border-e px-4 py-[18px] transition-colors hover:bg-gray-100"
      >
        <MediaImage
          src={subMenu.image?.url}
          alt=""
          kind="category"
          className="h-5 w-5"
        />
        <bdi>{subMenu.title}</bdi>
        {selectedCategory === subMenu.slug && (
          <HiOutlineBadgeCheck size={18} color="#663dff" />
        )}
      </Link>
    </li>
  );
}

export default SubMenuItem;
