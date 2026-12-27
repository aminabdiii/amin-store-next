"use client";

import QueryError from "../../../ui/QueryError";
import PageLoader from "../../../ui/PageLoader";
import { useAllUser } from "../useAllUser";
import { useGetUser } from "../../../hooks/useGetUser";
import LoadMoreButton from "../../../ui/LoadMoreButton";
import Empty from "../../../ui/Empty";

import UserBox from "./UserBox";
import UserPanelContainer from "../UserPanelContainer";

function Users() {
  const query = useAllUser();
  const { user: signInUser, isLoading: gettingUser } = useGetUser();

  if (query.error && !query.data) return <QueryError onRetry={query.refetch} />;

  if (query.isLoading || gettingUser || !signInUser) return <PageLoader />;

  const users = query.data.pages.flatMap((page) => page.data).filter((user) => user.id !== signInUser.id);

  return (
    <UserPanelContainer>
      <div className="divide-y border-y">
        {users.map((user) => {
          return <UserBox key={user.id} user={user} />;
        })}

        {!users.length && !query.hasNextPage && (
          <div className="col-span-4 flex w-full justify-center">
            <Empty
              title="No other accounts"
              description="Currently, no users have registered except for you"
            />
          </div>
        )}
      </div>
      <LoadMoreButton query={query} automatic={false} />
    </UserPanelContainer>
  );
}

export default Users;
