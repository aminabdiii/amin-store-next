import { useEffect } from "react";

function useInfiniteScroll({ fetchNextPage, inView }: { fetchNextPage: () => unknown; inView: boolean }) {
  useEffect(() => {
    if (inView) fetchNextPage();
  }, [fetchNextPage, inView]);
}

export default useInfiniteScroll;
