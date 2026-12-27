"use client";

import Empty from "../../../ui/Empty";
import QueryError from "../../../ui/QueryError";
import PageLoader from "../../../ui/PageLoader";
import { useInfiniteQuery } from "@tanstack/react-query";
import { nextPage } from "../../../services/apiClient";
import { getAdminProducts } from "../../../services/productsApi";

import UserPanelContainer from "../UserPanelContainer";
import AdminProductBox from "./AdminProductBox";
import CreateProductForm from "./CreateProductForm";
import { useCategories } from "../../../hooks/useCategories";

import LoadMoreButton from "../../../ui/LoadMoreButton";

function AdminPanelProducts() {
  const query = useInfiniteQuery({
    queryKey: ["admin-products"],
    queryFn: ({ pageParam }) => getAdminProducts({ pageParam }),
    initialPageParam: 1,
    getNextPageParam: nextPage,
  });

  const {
    categories,
    error: categoriesError,
    refetch: refetchCategories,
    isLoading: isGettingCategories,
  } = useCategories();

  const isLoading = query.isLoading || isGettingCategories;

  if ((query.error && !query.data) || categoriesError)
    return (
      <QueryError
        onRetry={() => {
          query.refetch();
          refetchCategories();
        }}
      />
    );

  if (isLoading) return <PageLoader />;

  return (
    <UserPanelContainer>
      <CreateProductForm categories={categories} />
      <div className="grid grid-cols-1 gap-3 vxs:grid-cols-2 lg:grid-cols-3 lg:gap-6">
        {query.data.pages
          .flatMap((page) => page.data)
          .map((product) => (
            <AdminProductBox key={product.id} product={product} />
          ))}
        {!query.data.pages[0].data.length && <Empty title="No products yet" />}
        <LoadMoreButton query={query} />
      </div>
    </UserPanelContainer>
  );
}

export default AdminPanelProducts;
