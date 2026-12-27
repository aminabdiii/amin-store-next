import type { Metadata } from "next";
import { connection } from "next/server";
import type { ReactNode } from "react";
import { publicData, publicList } from "@/lib/public-data";
import type { Article, Media, Page, Product as ProductData } from "@/lib/contracts";
import HeroSection from "@/features/home/HeroSection";
import Heading from "@/features/home/HeadingSection";
import FeatureItem from "@/features/home/FeatureItem";
import ProductCarousel from "@/features/home/ProductCarousel";
import MostPopularBrands from "@/features/home/MostPopularBrands";
import Product from "@/features/products/Product";
import ArticleItem from "@/ui/ArticleItem";
import Container from "@/ui/Container";
import RefreshError from "@/ui/RefreshError";
import QuestionAccordion from "@/ui/QuestionAccordion";

export const metadata: Metadata = { alternates: { canonical: "/home" } };
type Faq = { id: number; title: string; description: string };
type Brand = { id: number; title: string; image: Media | null };
type Feature = Faq & { image: Media | null; shadowColor: string | null };

async function SectionData<T>({ load, render }: { load: () => Promise<T>; render: (data: T) => ReactNode }) {
  let data: T;
  try {
    data = await load();
  } catch {
    return <RefreshError />;
  }
  return render(data);
}

function HomeSection({ children, id }: { children: ReactNode; id?: string }) {
  return (
    <section id={id} className="scroll-mt-24">
      {children}
    </section>
  );
}

export default async function HomePage() {
  await connection();
  return (
    <>
      <HeroSection />
      <Container className="">
        <HomeSection id="last-products">
          <Heading title="Latest Products" path="/products" buttonTextContent="All Products" />
          <SectionData
            load={() => publicData<Page<ProductData>>("/products", { sort: "newest", limit: 8 })}
            render={({ data }) => <ProductCarousel cards={data.map((product) => <Product key={product.id} product={product} />)} />}
          />
        </HomeSection>
        <HomeSection>
          <Heading title="Why buy from us?" />
          <SectionData
            load={() => publicList<Feature>("/features", "features")}
            render={(features) => <div className="grid gap-6 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
              {features.map((feature) => <FeatureItem key={feature.id} feature={feature} />)}
            </div>}
          />
        </HomeSection>
        <HomeSection>
          <Heading title="Discount Products" path="/products?discount-products=true" buttonTextContent="Discounts" />
          <SectionData
            load={() => publicData<Page<ProductData>>("/products", { discounted: true, limit: 12 })}
            render={({ data }) => <ProductCarousel cards={data.map((product) => <Product key={product.id} product={product} />)} />}
          />
        </HomeSection>
        <HomeSection>
          <Heading title="Latest Articles" path="/articles" buttonTextContent="More articles" />
          <SectionData
            load={() => publicData<Page<Article>>("/articles", { limit: 6 }, "articles")}
            render={({ data }) => <div className="my-5 grid gap-5 vxs:grid-cols-2 850:grid-cols-3">
              {data.map((article) => <ArticleItem key={article.id} article={article} />)}
            </div>}
          />
        </HomeSection>
        <HomeSection>
          <SectionData
            load={() => publicList<Brand>("/brands", "brands")}
            render={(brands) => <MostPopularBrands brands={brands} />}
          />
        </HomeSection>
        <HomeSection>
          <Heading title="Frequently asked questions" />
          <SectionData
            load={() => publicList<Faq>("/faqs", "faqs")}
            render={(questions) => <div className="flex flex-col gap-6">
              {questions.map((question) => <QuestionAccordion key={question.id} question={question} />)}
            </div>}
          />
        </HomeSection>
      </Container>
    </>
  );
}
