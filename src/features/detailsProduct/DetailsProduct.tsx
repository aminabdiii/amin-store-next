"use client";

import type { Product } from "@/lib/contracts";
import type { Locale } from "@/routing/paths";
import QueryError from "../../ui/QueryError";
import { useGetUser } from "../../hooks/useGetUser";
import { useGetCommentsByProductId } from "./useGetCommentsByProductId";
import InformationSection from "./InformationSection";
import CommentForm from "./CommentForm";
import Comments from "./Comments";
import PageLoader from "../../ui/PageLoader";

export function ProductInformation({ product, locale }: { product: Product; locale: Locale }) {
  const { user, error } = useGetUser();
  return <InformationSection product={product} userId={error ? undefined : user?.id} locale={locale} />;
}

export function ProductReviews({ locale }: { locale: Locale }) {
  const { user, isLoading: isUserLoading, error: userError, refetch: refetchUser } = useGetUser();
  const { comments, isLoading, error, refetch } = useGetCommentsByProductId();

  return (
    <div className="mb-12 grid gap-8 border-t pt-8 md:grid-cols-2 md:gap-x-[6%]">
      {userError ? (
        <QueryError onRetry={refetchUser} locale={locale} />
      ) : (
        !isUserLoading && <CommentForm user={user} commentsLength={comments.length} locale={locale} />
      )}
      {error && <QueryError onRetry={refetch} locale={locale} />}
      {isLoading ? <PageLoader locale={locale} /> : <Comments locale={locale} comments={comments} />}
    </div>
  );
}
