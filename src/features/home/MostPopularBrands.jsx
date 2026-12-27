import MediaImage from "../../ui/MediaImage";
import HeadingSection from "./HeadingSection";

export default function MostPopularBrands({ brands, locale }) {
  return (
    <section>
      <HeadingSection title={locale === "fa" ? "برندهای محبوب" : "Popular brands"} />
      <ul className="flex flex-wrap gap-8">
        {brands.map((brand) => (
          <li key={brand.id}>
            <MediaImage src={brand.image?.url} alt={brand.title} className="w-24 rounded-xl" kind="brand" />
          </li>
        ))}
      </ul>
    </section>
  );
}
