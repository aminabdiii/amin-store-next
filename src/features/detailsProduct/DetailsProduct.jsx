"use client";

import QueryError from "../../ui/QueryError";
import { useGetUser } from "../../hooks/useGetUser";
import { useGetCommentsByProductId } from "./useGetCommentsByProductId";
import InformationSection from "./InformationSection";
import CommentForm from "./CommentForm";
import Comments from "./Comments";
import { Skeleton } from "@mui/material";

export function ProductInformation({ product, locale }) {
  const { user, error } = useGetUser();
  return <InformationSection product={product} userId={error ? undefined : user?.id} locale={locale} />;
}

export function ProductReviews({ locale }) {
  const { user, isLoading: isUserLoading, error: userError, refetch: refetchUser } = useGetUser();
  const { comments, isLoading, error, refetch } = useGetCommentsByProductId();

  return (
    <>
      {userError ? <QueryError onRetry={refetchUser} locale={locale} /> :
        !isUserLoading && <CommentForm user={user} commentsLength={comments.length} locale={locale} />}
      {error && <QueryError onRetry={refetch} locale={locale} />}
      {isLoading ? <Skeleton variant="rounded" height={80} /> : <Comments comments={comments} />}
    </>
  );
}
