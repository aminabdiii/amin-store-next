import MediaImage from "./MediaImage";

function ProductImage({
  src,
  alt = "",
  className = "",
  loading = "lazy",
}: {
  src?: string | null;
  alt?: string;
  className?: string;
  loading?: "lazy" | "eager";
}) {
  return <MediaImage src={src} alt={alt} className={className} loading={loading} kind="product" />;
}

export default ProductImage;
