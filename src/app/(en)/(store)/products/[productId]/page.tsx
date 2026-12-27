import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { Suspense } from "react";
import { getCategories, getProduct, publicData } from "@/lib/public-data";
import { searchString, type Search } from "@/lib/catalog-query";
import type { Page, Product as ProductData } from "@/lib/contracts";
import { categoryPath, productPath } from "@/routing/paths";
import BreadCrumbs from "@/ui/BreadCrumbs";
import Container from "@/ui/Container";
import Empty from "@/ui/Empty";
import RefreshError from "@/ui/RefreshError";
import Heading from "@/features/home/HeadingSection";
import Product from "@/features/products/Product";
import ThumbSwiper from "@/features/detailsProduct/ThumbSwiper";
import { ProductInformation, ProductReviews } from "@/features/detailsProduct/DetailsProduct";

type Props = { params: Promise<{ productId: string }>; searchParams: Promise<Search> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { productId } = await params;
  const product = await getProduct(productId).catch(() => null);
  if (!product) return { title: "Product", robots: { index: false } };
  const path = productPath(product.id);
  const description = product.description.replace(/\s+/g, " ").trim().slice(0, 155);
  return {
    title: product.title,
    description,
    alternates: { canonical: path },
    openGraph: { title: product.title, description, url: path, images: product.images[0]?.url },
  };
}

async function Related({ id }: { id: number }) {
  const results = await publicData<Page<ProductData>>(`/products/${id}/related`).catch(() => null);
  if (!results) return <RefreshError />;
  return (
    <section>
      <Heading title="Related Products" />
      {results.data.length ? (
        <div className="grid gap-5 vxs:grid-cols-2 sm:grid-cols-3 850:grid-cols-4">
          {results.data.map((product) => <Product key={product.id} product={product} />)}
        </div>
      ) : <Empty title="No related products" description="There are currently no related products recommended for this item." />}
    </section>
  );
}

export default async function ProductPage({ params, searchParams }: Props) {
  const { productId } = await params;
  const result = await getProduct(productId).then((product) => ({ product }), () => null);
  if (!result) return <RefreshError />;
  if (!result.product) {
    if (!/^\d+$/.test(productId)) {
      const categories = await getCategories().catch(() => null);
      if (!categories) return <RefreshError />;
      const category = categories.find(({ slug }) => slug === productId);
      if (category) permanentRedirect(categoryPath(category.slug) + searchString(await searchParams));
    }
    notFound();
  }
  const { product } = result;

  return (
    <Container className="">
      <BreadCrumbs title={product.title} category={product.category} />
      <section className="my-5 flex flex-col items-center gap-8 border-b-2 pb-5 md:flex-row md:items-start md:justify-between">
        <ThumbSwiper key={product.id} product={product} />
        <ProductInformation key={product.id} product={product} />
      </section>
      <ProductReviews key={product.id} />
      <Suspense fallback={<p role="status">Loading related products…</p>}>
        <Related id={product.id} />
      </Suspense>
    </Container>
  );
}
