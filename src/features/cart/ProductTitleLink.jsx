import Link from "next/link";

function ProductTitleLink({ path, title }) {
  return (
    <Link
      href={path}
      className="line-clamp-2 text-pretty text-sm font-semibold 450:text-base sm:text-lg"
    >
      {title}
    </Link>
  );
}

export default ProductTitleLink;
