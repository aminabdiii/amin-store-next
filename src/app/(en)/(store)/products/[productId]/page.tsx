import ProductPage, { productMetadata, type ProductRouteProps } from "@/features/detailsProduct/ProductPage";

export const generateMetadata = (props: ProductRouteProps) => productMetadata(props, "en");

export default function EnglishProductPage(props: ProductRouteProps) {
  return <ProductPage {...props} locale="en" />;
}
