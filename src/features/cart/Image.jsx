import Link from "next/link";
import ProductImage from "../../ui/ProductImage";

function Image({ src, alt, path }) {
  return (
    <Link href={path} className="block w-full">
      <ProductImage className="w-full" src={src} alt={alt} />
    </Link>
  );
}

export default Image;
