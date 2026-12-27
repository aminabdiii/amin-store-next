import { catalogSorts } from "@/lib/catalog-query";
import type { Locale } from "@/routing/paths";
import { formatMoney } from "@/utils/money";

const faNumber = new Intl.NumberFormat("fa");
const faPrice = new Intl.NumberFormat("fa", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const faPercent = new Intl.NumberFormat("fa", { style: "percent" });

export function catalogTitle(locale: Locale, category?: string) {
  const name = category?.replaceAll("-", " ");
  if (locale === "fa") return name ? `محصولات ${name}` : "محصولات";
  return name ? `${name} products` : "Products";
}

export function catalogMoney(value: string, locale: Locale) {
  if (locale === "en") return `$${formatMoney(value)}`;
  return `${faPrice.format(value as `${number}`)} دلار`;
}

export function catalogPriceInput(value: string) {
  return value
    .trim()
    .replace(/[۰-۹]/g, (digit) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(digit)))
    .replace(/[٠-٩]/g, (digit) => String("٠١٢٣٤٥٦٧٨٩".indexOf(digit)))
    .replaceAll("٫", ".");
}

export const catalogCopy = {
  en: {
    filterProducts: "Filter products",
    filters: "Filters",
    closeFilters: "Close filters",
    showResults: "Show results",
    browse: "Browse all products",
    activeFilters: "Active filters",
    clearFilters: "Clear filters",
    removeFilter: (name: string) => `Remove filter: ${name}`,
    removePrice: (name: string) => `Remove price filter: ${name}`,
    filterLabels: {
      "available-products": ["Available products", "Unavailable products"],
      "discount-products": ["Discount products", "Products without a discount"],
      presale: ["Pre-sale products", "Products outside pre-sale"],
    },
    priceRange: "Price range (USD)",
    minPrice: "Minimum price",
    maxPrice: "Maximum price",
    applyPrice: "Apply price",
    invalidPrice: "Use up to two decimal places. Minimum price must be at most maximum price.",
    fromPrice: (price: string) => `From ${price}`,
    toPrice: (price: string) => `Up to ${price}`,
    searchProducts: "Search products",
    search: "Search",
    clearSearch: "Clear search",
    sortBy: "Sort by",
    sorts: catalogSorts,
    results: "Product results",
    count: (total: number) => `${total} ${total === 1 ? "product" : "products"}`,
    empty: "No products found",
    emptyHint: "Try another search or remove a filter.",
    loading: "Loading products…",
    loadMore: "Load more",
    shipping: (days: number) => `${days}-day delivery`,
    presale: "Pre-order",
    unavailable: "Out of stock",
    discount: (value: number) => `${value}%`,
    rating: (value: string) => value,
  },
  fa: {
    filterProducts: "فیلتر محصولات",
    filters: "فیلترها",
    closeFilters: "بستن فیلترها",
    showResults: "نمایش نتایج",
    browse: "مشاهدهٔ همهٔ محصولات",
    activeFilters: "فیلترهای فعال",
    clearFilters: "پاک کردن فیلترها",
    removeFilter: (name: string) => `حذف فیلتر ${name}`,
    removePrice: (name: string) => `حذف فیلتر قیمت ${name}`,
    filterLabels: {
      "available-products": ["محصولات موجود", "محصولات ناموجود"],
      "discount-products": ["محصولات تخفیف‌دار", "محصولات بدون تخفیف"],
      presale: ["محصولات پیش‌فروش", "محصولات خارج از پیش‌فروش"],
    },
    priceRange: "بازهٔ قیمت (دلار آمریکا)",
    minPrice: "حداقل قیمت",
    maxPrice: "حداکثر قیمت",
    applyPrice: "اعمال قیمت",
    invalidPrice: "قیمت را با حداکثر دو رقم اعشار وارد کنید. حداقل قیمت نباید از حداکثر بیشتر باشد.",
    fromPrice: (price: string) => `از ${price}`,
    toPrice: (price: string) => `تا ${price}`,
    searchProducts: "جست‌وجوی محصولات",
    search: "جست‌وجو",
    clearSearch: "پاک کردن جست‌وجو",
    sortBy: "مرتب‌سازی",
    sorts: {
      rate: "بیشترین امتیاز",
      default: "پیش‌فرض",
      newest: "جدیدترین",
      cheapest: "کمترین قیمت",
      "most-expensive": "بیشترین قیمت",
      "most-view": "پربازدیدترین",
      "fastest-shipping": "سریع‌ترین ارسال",
    } satisfies Record<keyof typeof catalogSorts, string>,
    results: "نتایج محصولات",
    count: (total: number) => `${faNumber.format(total)} محصول`,
    empty: "محصولی پیدا نشد",
    emptyHint: "عبارت دیگری جست‌وجو کنید یا یکی از فیلترها را بردارید.",
    loading: "در حال بارگیری محصولات…",
    loadMore: "نمایش محصولات بیشتر",
    shipping: (days: number) => `تحویل ${faNumber.format(days)} روزه`,
    presale: "پیش‌فروش",
    unavailable: "ناموجود",
    discount: (value: number) => faPercent.format(value / 100),
    rating: (value: string) => faNumber.format(Number(value)),
  },
};

export type CatalogCopy = (typeof catalogCopy)[Locale];
