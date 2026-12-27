import ProductPage, { productMetadata, type ProductRouteProps } from "@/features/detailsProduct/ProductPage";

export const generateMetadata = (props: ProductRouteProps) => productMetadata(props, "fa");

export default function PersianProductPage(props: ProductRouteProps) {
  return <ProductPage {...props} locale="fa" />;
}
