import type { Locale } from "@/routing/paths";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { insertCommentApi } from "../../services/commentsApi";
import { toast } from "react-toastify";
import { useParams } from "next/navigation";

export function useInsertComment(locale: Locale) {
  const queryClient = useQueryClient();
  const { productId } = useParams<{ productId: string }>();
  const { mutate: insertComment, isPending } = useMutation({
    mutationFn: (commentInfo: { rating: number; content: string }) =>
      insertCommentApi({ ...commentInfo, productId }),

    onSuccess() {
      toast.success(
        locale === "fa"
          ? "نظر شما ثبت شد و پس از بررسی نمایش داده می‌شود."
          : "Your comment has been submitted. It will be displayed after review.",
        { autoClose: 5000 },
      );
      queryClient.invalidateQueries({ queryKey: [`comments-${productId}`] });
    },
    onError(error) {
      toast.error(locale === "fa" ? "ثبت نظر انجام نشد." : error.message);
    },
  });

  return { insertComment, isPending };
}
