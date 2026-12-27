import { useState } from "react";
import { useForm } from "react-hook-form";
import { useQuery, useQueryClient, useMutation } from "@tanstack/react-query";
import { toast } from "react-toastify";
import { getDetailsArticle, insertNewArticleApi, updateArticleApi } from "../../../services/articlesApi";
import { showDialog } from "../../../ui/dialogs/dialogService";
import Modal from "../../../ui/dialogs/Modal";
import PageLoader from "../../../ui/PageLoader";
import QueryError from "../../../ui/QueryError";
import ImageField from "../ImageField";
import { useUploadProductImages } from "../products/useUploadProductImages";
import ArticleEditor from "./ArticleEditor";

export default function ArticleForm({ articleId, onClose }) {
  const {
    data: article,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ["article", articleId],
    queryFn: () => getDetailsArticle({ id: articleId }),
    enabled: !!articleId,
    gcTime: 0,
    refetchOnWindowFocus: false,
  });
  const {
    register,
    handleSubmit,
    formState: { isSubmitting, isDirty, errors },
  } = useForm();
  const client = useQueryClient();
  const { uploadProductImage } = useUploadProductImages();
  const save = useMutation({ mutationFn: articleId ? updateArticleApi : insertNewArticleApi });
  const [content, setContent] = useState(null);
  const [failure, setFailure] = useState("");
  const changed = content !== null && content !== article?.content;

  async function close() {
    if (isSubmitting) return;
    if (
      (isDirty || changed) &&
      !(await showDialog({
        title: "Discard unsaved changes?",
        status: "warning",
        confirmation: true,
        destructive: true,
        confirmLabel: "Discard",
        cancelLabel: "Keep editing",
      }))
    )
      return;
    onClose();
  }

  async function submit({ title, image }) {
    setFailure("");
    const html = content ?? article?.content;
    if (!html || !html.trim()) return setFailure("Add content before saving.");
    if (html.length > 200000)
      return setFailure("Article content exceeds the 200,000 character limit including formatting.");
    try {
      const file = image?.[0];
      const uploaded = file ? await uploadProductImage({ fileBody: file }) : null;
      // Preserve previously published markup and unrelated edits when only metadata changes.
      const fields = {
        ...(title.trim() !== article?.title ? { title: title.trim() } : {}),
        ...(changed ? { content: html } : {}),
        ...(uploaded ? { imageId: uploaded.id } : {}),
      };
      if (!Object.keys(fields).length) return onClose();
      await save.mutateAsync(articleId ? { id: articleId, ...fields } : fields);
      await client.invalidateQueries({ queryKey: ["articles"] });
      toast.success(articleId ? "Article updated." : "Article published.");
      onClose();
    } catch (error) {
      setFailure(error.message);
    }
  }

  return (
    <Modal wide title={articleId ? "Edit article" : "New article"} onClose={close}>
      {isLoading ? (
        <PageLoader />
      ) : error || (articleId && !article) ? (
        <QueryError onRetry={refetch} />
      ) : (
        <form className="grid min-w-0 grid-cols-1 gap-5" onSubmit={handleSubmit(submit)}>
          <label className="grid gap-2 font-semibold">
            Title
            <input
              data-initial-focus
              className="min-w-0 rounded-xl border p-3 font-normal"
              dir="auto"
              defaultValue={article?.title}
              maxLength={250}
              aria-invalid={!!errors.title}
              {...register("title", { validate: (value) => !!value.trim() || "Enter an article title." })}
            />
          </label>
          {errors.title && (
            <p role="alert" className="text-sm text-[var(--danger)]">
              {errors.title.message}
            </p>
          )}
          <ImageField
            label={articleId ? "Replace cover image (optional)" : "Cover image"}
            required={!articleId}
            register={register}
          />
          {errors.image && (
            <p role="alert" className="text-sm text-[var(--danger)]">
              {errors.image.message}
            </p>
          )}
          <ArticleEditor
            value={article?.content ?? ""}
            onChange={(html) => {
              setContent(html);
              setFailure("");
            }}
          />
          {failure && (
            <p role="alert" className="text-sm text-[var(--danger)]">
              {failure}
            </p>
          )}
          <div className="sticky bottom-0 flex flex-wrap justify-end gap-3 border-t bg-[var(--paper)] py-4">
            <button type="button" className="action secondary" disabled={isSubmitting} onClick={close}>
              Cancel
            </button>
            <button
              className="action"
              disabled={isSubmitting || (articleId && !changed && !isDirty)}
              aria-busy={isSubmitting}
            >
              {isSubmitting ? "Saving…" : articleId ? "Save changes" : "Publish article"}
            </button>
          </div>
        </form>
      )}
    </Modal>
  );
}
