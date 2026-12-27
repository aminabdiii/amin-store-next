import { productPath } from "../../../routing/paths";
import { HiArchiveBox, HiCheckBadge, HiEye, HiTrash } from "react-icons/hi2";
import Link from "next/link";
import { showDialog } from "../../../ui/dialogs/dialogService";
import MediaImage from "../../../ui/MediaImage";
import { useConfirmUserComment } from "./useConfirmUserComment";
import { useDeleteComment } from "./useDeleteComment";

function AdminPanelCommentBox({ comment: { user, productId, approved: isConfirm, content, id } }) {
  const userName = user?.fullName;
  const useravatar = user?.avatarUrl;
  const { confirmComment } = useConfirmUserComment();
  const { deleteComment } = useDeleteComment();

  function handleShowCommentContent() {
    showDialog({
      title: userName,
      description: content,
    });
  }
  function handleConfirmComment() {
    if (isConfirm) return;
    showDialog({
      title: "Are you sure about confirming this comment?",
      status: "question",
      confirmation: true,
      confirmLabel: "Approve comment",
    }).then((result) => {
      if (result) {
        confirmComment({ id });
      }
    });
  }
  function handleDeleteComment() {
    showDialog({
      title: "Are you sure about deleting the desired comment ?",
      status: "warning",
      confirmation: true,
      destructive: true,
      confirmLabel: "Delete comment",
    }).then((result) => {
      if (result) {
        deleteComment({ id });
      }
    });
  }

  return (
    <div className="relative flex flex-col items-center gap-3 rounded-2xl border p-4">
      <div className="relative size-16 overflow-hidden rounded-full">
        <MediaImage className="h-full w-full" src={useravatar} alt={userName} kind="avatar" />
      </div>
      <div>
        <h4 className="text-xl font-semibold">{userName}</h4>
      </div>
      <div className="grid w-full space-y-3">
        <button className="action secondary" onClick={handleShowCommentContent}>
          <span>
            <HiEye size={20} />
          </span>
          <span>Read comment</span>
        </button>
        <Link href={productPath(productId)} target="_blank" className="action secondary">
          <span>
            <HiArchiveBox size={20} />
          </span>
          <span>Product</span>
        </Link>
        {isConfirm ? (
          <button disabled={true} className="action">
            <span>Approved</span>
          </button>
        ) : (
          <button className="action" onClick={handleConfirmComment}>
            <span>
              <HiCheckBadge size={20} />
            </span>
            <span>Approve</span>
          </button>
        )}
      </div>

      <button
        onClick={handleDeleteComment}
        className="icon-btn absolute end-2 top-2 text-[var(--danger)]"
        aria-label="Delete comment"
      >
        <HiTrash className="!h-7 !w-7 sm:!h-6 sm:!w-6" />
      </button>
    </div>
  );
}

export default AdminPanelCommentBox;
