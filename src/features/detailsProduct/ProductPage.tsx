import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { Suspense } from "react";
import { getCategories, getProduct, publicData } from "@/lib/public-data";
import { searchString, type Search } from "@/lib/catalog-query";
import type { Page, Product as ProductData } from "@/lib/contracts";
import { catalogPath, productPath, type Locale } from "@/routing/paths";
import BreadCrumbs from "@/ui/BreadCrumbs";
import Container from "@/ui/Container";
import Empty from "@/ui/Empty";
import RefreshError from "@/ui/RefreshError";
import Heading from "@/features/home/HeadingSection";
import Product from "@/features/products/Product";
import ThumbSwiper from "@/features/detailsProduct/ThumbSwiper";
import { ProductInformation, ProductReviews } from "@/features/detailsProduct/DetailsProduct";

export type ProductRouteProps = { params: Promise<{ productId: string }>; searchParams: Promise<Search> };

export async function productMetadata({ params }: ProductRouteProps, locale: Locale): Promise<Metadata> {
  const { productId } = await params;
  const product = await getProduct(productId).catch(() => null);
  if (!product) return { title: locale === "fa" ? "محصول" : "Product", robots: { index: false } };
  const path = productPath(product.id, locale);
  const description = product.description.replace(/\s+/g, " ").trim().slice(0, 155);
  return {
    title: product.title,
    description,
    alternates: {
      canonical: path,
      languages: { en: productPath(product.id), fa: productPath(product.id, "fa") },
    },
    openGraph: {
      title: product.title,
      description,
      url: path,
      locale: locale === "fa" ? "fa_IR" : "en_US",
      images: product.images[0]?.url,
    },
  };
}

async function Related({ id, locale }: { id: number; locale: Locale }) {
  const results = await publicData<Page<ProductData>>(`/products/${id}/related`).catch(() => null);
  if (!results) return <RefreshError locale={locale} />;
  return (
    <section>
      <Heading title={locale === "fa" ? "محصولات مرتبط" : "Related products"} />
      {results.data.length ? (
        <div className="grid gap-5 vxs:grid-cols-2 sm:grid-cols-3 850:grid-cols-4">
          {results.data.map((product) => (
            <Product key={product.id} product={product} locale={locale} />
          ))}
        </div>
      ) : (
        <Empty
          title={locale === "fa" ? "محصول مرتبطی پیدا نشد" : "No related products"}
          description={
            locale === "fa"
              ? "در حال حاضر پیشنهادی برای این محصول وجود ندارد."
              : "There are currently no related products recommended for this item."
          }
        />
      )}
    </section>
  );
}

export default async function ProductPage({
  params,
  searchParams,
  locale,
}: ProductRouteProps & { locale: Locale }) {
  const { productId } = await params;
  const result = await getProduct(productId).then(
    (product) => ({ product }),
    () => null,
  );
  if (!result) return <RefreshError locale={locale} />;
  if (!result.product) {
    if (!/^\d+$/.test(productId)) {
      const categories = await getCategories().catch(() => null);
      if (!categories) return <RefreshError locale={locale} />;
      const category = categories.find(({ slug }) => slug === productId);
      if (category) permanentRedirect(catalogPath(locale, category.slug) + searchString(await searchParams));
    }
    notFound();
  }
  const { product } = result;

  return (
    <Container>
      <BreadCrumbs title={product.title} category={product.category} locale={locale} />
      <section className="my-8 grid items-start gap-7 md:grid-cols-2 md:gap-[6%] lg:mb-14">
        <ThumbSwiper key={product.id} product={product} locale={locale} />
        <ProductInformation key={product.id} product={product} locale={locale} />
      </section>
      <ProductReviews key={product.id} locale={locale} />
      <Suspense
        fallback={
          <p role="status">
            {locale === "fa" ? "در حال بارگیری محصولات مرتبط…" : "Loading related products…"}
          </p>
        }
      >
        <Related id={product.id} locale={locale} />
      </Suspense>
    </Container>
  );
}
