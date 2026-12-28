import type { Review } from "@/lib/contracts";
import type { Locale } from "@/routing/paths";
import { FiStar } from "react-icons/fi";
import MediaImage from "../../ui/MediaImage";

function Comments({ comments, locale }: { comments: Review[]; locale: Locale }) {
  if (!comments?.length) return null;

  return (
    <div className="flex flex-col gap-5 ">
      {comments.map((comment) => {
        if (!comment.approved) return null;
        return (
          <div key={comment.id} className="flex flex-col gap-2.5 rounded-xl bg-gray-100 p-4">
            <div className="flex items-center justify-between border-b pb-4">
              <div className="flex items-center gap-3.5">
                <div className="size-10 overflow-hidden rounded-full">
                  <MediaImage
                    src={comment.user?.avatarUrl}
                    className="h-full w-full"
                    alt={comment.user?.fullName}
                    kind="avatar"
                  />
                </div>
                <div className="space-y-1">
                  <h4 className="font-medium">
                    <bdi>{comment.user?.fullName}</bdi>
                  </h4>
                  <p className="text-sm font-medium text-neutral-500">
                    {new Date(comment.createdAt).toLocaleDateString(locale, { timeZone: "UTC" })}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-0.5 font-bold text-amber-700">
                <span>
                  <FiStar />
                </span>
                <span>{Number(comment.rating).toLocaleString(locale)}</span>
              </div>
            </div>
            <div>
              <p className=" text-pretty break-words text-sm leading-6 text-gray-900 sm:text-base sm:leading-7">
                <bdi>{comment.content}</bdi>
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default Comments;
