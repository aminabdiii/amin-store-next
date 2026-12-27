import { FiArrowUpRight } from "react-icons/fi";
import Link from "next/link";

export default function HeadingSection({ title, buttonTextContent = "", path = "" }) {
  return (
    <div className="section-heading">
      <h2>{title}</h2>
      {path && (
        <Link href={path}>
          {buttonTextContent}
          <FiArrowUpRight className="rtl:-scale-x-100" aria-hidden />
        </Link>
      )}
    </div>
  );
}
