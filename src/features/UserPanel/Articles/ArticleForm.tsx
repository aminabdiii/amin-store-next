type ArticleValues = { title: string; image: FileList };
import type { Article } from "@/lib/contracts";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "react-toastify";
import { saveContent } from "@/services/adminApi";
import Modal from "@/ui/dialogs/Modal";
import { usePanel } from "../usePanel";
import { useDraft } from "../useDraft";
import ImageField from "../ImageField";
import { useUploadProductImages } from "../products/useUploadProductImages";
import ArticleEditor from "./ArticleEditor";

export default function ArticleForm({
  article,
  onClose,
}: {
  article: Partial<Article>;
  onClose: () => void;
}) {
  const { t, locale, message } = usePanel();
  const {
    register,
    handleSubmit,
    formState: { isSubmitting, isDirty, errors },
  } = useForm<ArticleValues>({ defaultValues: { title: article.title ?? "" } });
  const client = useQueryClient();
  const { uploadProductImage } = useUploadProductImages();
  const [content, setContent] = useState<string | null>(null);
  const [failure, setFailure] = useState("");
  const changed = content !== null && content !== article.content;
  const dirty = isDirty || changed;
  const close = useDraft(dirty, isSubmitting, onClose);

  async function submit({ title, image }: ArticleValues) {
    setFailure("");
    const html = content ?? article.content;
    if (!html?.trim()) return setFailure(t.emptyBody);
    if (html.length > 200000) return setFailure(t.longBody);
    try {
      const file = image?.[0];
      const uploaded = file ? await uploadProductImage({ fileBody: file }) : null;
      // Preserve previously published markup when only metadata changes.
      const fields = {
        ...(title.trim() !== article.title ? { title: title.trim() } : {}),
        ...(changed ? { content: html } : {}),
        ...(uploaded ? { imageId: uploaded.id } : {}),
      };
      if (!Object.keys(fields).length) return onClose();
      await saveContent("articles", article.id, fields);
      await client.invalidateQueries({ queryKey: ["admin", "articles"] });
      toast.success(t.saved);
      onClose();
    } catch (error) {
      setFailure(message(error));
    }
  }
  return (
    <Modal wide locale={locale} title={article.id ? t.editArticle : t.newArticle} onClose={close}>
      <form
        inert={isSubmitting}
        className="grid min-w-0 grid-cols-1 gap-5"
        noValidate
        onSubmit={handleSubmit(submit)}
      >
        <label className="grid gap-2 font-semibold">
          {t.title}
          <input
            data-initial-focus
            className="min-w-0 rounded-xl border p-3 font-normal"
            dir="auto"
            maxLength={250}
            aria-required="true"
            aria-invalid={!!errors.title}
            aria-describedby={errors.title ? "article-title-error" : undefined}
            {...register("title", { validate: (value) => !!value.trim() || t.enterTitle })}
          />
        </label>
        {errors.title && (
          <p role="alert" id="article-title-error">
            {errors.title.message}
          </p>
        )}
        <ImageField
          name="image"
          label={article.id ? t.replaceCover : t.cover}
          current={article.image?.url}
          required={!article.id}
          register={register}
          error={errors.image}
        />
        <div>
          <ArticleEditor
            value={article.content ?? ""}
            onChange={(html) => {
              setContent(html);
              setFailure("");
            }}
          />
        </div>
        {failure && <p role="alert">{failure}</p>}
        <div className="editor-bar">
          {dirty && <small className="me-auto">{t.draft}</small>}
          <button type="button" className="btn" disabled={isSubmitting} onClick={close}>
            {t.cancel}
          </button>
          <button className="btn primary" disabled={isSubmitting || (!!article.id && !dirty)}>
            {isSubmitting ? t.saving : article.id ? t.save : t.publish}
          </button>
        </div>
      </form>
    </Modal>
  );
}
