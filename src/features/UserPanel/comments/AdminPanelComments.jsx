"use client";

import Empty from "../../../ui/Empty";
import QueryError from "../../../ui/QueryError";
import UserPanelContainer from "../UserPanelContainer";
import { useAllComments } from "./useAllComments";
import AdminPanelCommentBox from "./AdminPanelCommentBox";
import PageLoader from "../../../ui/PageLoader";
import LoadMoreButton from "../../../ui/LoadMoreButton";

function AdminPanelComments() {
  const query = useAllComments();
  const { error, refetch, isLoading, data } = query;

  if (error && !data) return <QueryError onRetry={refetch} />;

  if (isLoading) return <PageLoader />;

  return (
    <UserPanelContainer>
      <div className="grid grid-cols-1 gap-6 xs:grid-cols-2 xl:grid-cols-3">
        {data.pages
          .flatMap((page) => page.data)
          .map((comment) => {
            return <AdminPanelCommentBox key={`comment-${comment.id}`} comment={comment} />;
          })}
        {!data.pages[0].data.length && <Empty title="No reviews yet" />}
        <LoadMoreButton query={query} />
      </div>
    </UserPanelContainer>
  );
}

export default AdminPanelComments;
