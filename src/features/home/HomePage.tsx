import { categoryTitle } from "@/lib/category-title";
import { connection } from "next/server";
import Link from "next/link";
import { getCategories, publicData, publicList } from "@/lib/public-data";
import type { Article, Media, Page, Product as ProductData } from "@/lib/contracts";
import { catalogPath, articlesPath, type Locale } from "@/routing/paths";
import HeroSection from "@/features/home/HeroSection";
import Heading from "@/features/home/HeadingSection";
import FeatureItem from "@/features/home/FeatureItem";
import ProductCarousel from "@/features/home/ProductCarousel";
import MostPopularBrands from "@/features/home/MostPopularBrands";
import styles from "@/features/home/home.module.css";
import Product from "@/features/products/Product";
import ArticleItem from "@/ui/ArticleItem";
import MediaImage from "@/ui/MediaImage";
import RefreshError from "@/ui/RefreshError";
import QuestionAccordion from "@/ui/QuestionAccordion";

type Faq = { id: number; title: string; description: string };
type Brand = { id: number; title: string; image: Media | null };
type Feature = Faq & { image: Media | null };

export default async function HomePage({ locale }: { locale: Locale }) {
  const fa = locale === "fa";
  const catalog = catalogPath(locale);
  await connection();
  const [categories, latest, deals, articles, features, brands, faqs] = await Promise.all([
    getCategories().catch(() => null),
    publicData<Page<ProductData>>("/products", { sort: "newest", limit: 8 }).catch(() => null),
    publicData<Page<ProductData>>("/products", { discounted: true, limit: 12 }).catch(() => null),
    publicData<Page<Article>>("/articles", { limit: 6 }, "articles").catch(() => null),
    publicList<Feature>("/features", "features").catch(() => null),
    publicList<Brand>("/brands", "brands").catch(() => null),
    publicList<Faq>("/faqs", "faqs").catch(() => null),
  ]);

  return (
    <div className={`shell ${styles.home}`}>
      <HeroSection locale={locale} slugs={categories?.map(({ slug }) => slug) ?? []} />
      {categories && categories.length > 0 && (
        <section>
          <Heading
            title={fa ? "خرید بر اساس دسته‌بندی" : "Shop by category"}
            path={catalog}
            buttonTextContent={fa ? "همهٔ محصولات" : "All products"}
          />
          <div className={styles.categories}>
            {categories.map((category) => (
              <Link key={category.id} href={catalogPath(locale, category.slug)}>
                <MediaImage kind="category" src={category.image?.url} className="w-full" loading="eager" />
                <bdi>{categoryTitle(category, locale)}</bdi>
              </Link>
            ))}
          </div>
        </section>
      )}
      {latest && latest.data.length > 0 && (
        <section id="last-products" className="scroll-mt-24">
          <Heading
            title={fa ? "تازه‌ترین محصولات" : "New arrivals"}
            path={catalog + "?sort=newest"}
            buttonTextContent={fa ? "مشاهدهٔ همه" : "View all"}
          />
          <ProductCarousel
            cards={latest.data.map((product) => (
              <Product locale={locale} key={product.id} product={product} />
            ))}
          />
        </section>
      )}
      {deals && deals.data.length > 0 && (
        <section>
          <Heading
            title={fa ? "محصولات تخفیف‌دار" : "On sale"}
            path={catalog + "?discount-products=true"}
            buttonTextContent={fa ? "همهٔ تخفیف‌ها" : "All deals"}
          />
          <ProductCarousel
            cards={deals.data.map((product) => (
              <Product locale={locale} key={product.id} product={product} />
            ))}
          />
        </section>
      )}
      {articles && articles.data.length > 0 && (
        <section>
          <Heading
            title={fa ? "تازه‌ترین مقاله‌ها" : "Latest articles"}
            path={articlesPath(locale)}
            buttonTextContent={fa ? "همهٔ مقاله‌ها" : "All articles"}
          />
          <div
            className={
              articles.data.length > 2
                ? "grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
                : "grid gap-6 sm:grid-cols-2"
            }
          >
            {articles.data.map((article) => (
              <ArticleItem locale={locale} key={article.id} article={article} />
            ))}
          </div>
        </section>
      )}
      {features && features.length > 0 && (
        <section>
          <Heading title={fa ? "چرا از ما خرید کنید؟" : "Why shop with us?"} />
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {features.map((feature) => (
              <FeatureItem key={feature.id} feature={feature} />
            ))}
          </div>
        </section>
      )}
      {brands && brands.length > 0 && <MostPopularBrands locale={locale} brands={brands} />}
      {faqs && faqs.length > 0 && (
        <section>
          <Heading title={fa ? "پرسش‌های متداول" : "Frequently asked questions"} />
          {faqs.map((question) => (
            <QuestionAccordion key={question.id} question={question} />
          ))}
        </section>
      )}
      {[categories, latest, deals, articles, features, brands, faqs].includes(null) && (
        <RefreshError locale={locale} />
      )}
    </div>
  );
}
