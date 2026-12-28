"use client";
import type { Content } from "@/services/adminApi";
import type { Article } from "@/lib/contracts";
import RowDetails from "./RowDetails";
import ActionsMenu from "./ActionsMenu";
import { FiPlus, FiEdit2, FiTrash2 } from "react-icons/fi";
import { categoryTitle } from "@/lib/category-title";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { useQueryClient } from "@tanstack/react-query";
import dynamic from "next/dynamic";
import Link from "next/link";
import { toast } from "react-toastify";
import { articlePath } from "@/routing/paths";
import { removeContent, saveContent } from "@/services/adminApi";
import MediaImage from "@/ui/MediaImage";
import Modal from "@/ui/dialogs/Modal";
import { usePanel } from "./usePanel";
import { useDraft } from "./useDraft";
import { useRowAction } from "./RowAction";
import { useUploadProductImages } from "./products/useUploadProductImages";
import ImageField from "./ImageField";
import FormField from "./FormField";
import AdminList from "./AdminList";

type ContentValues = {
  title: string;
  slug: string;
  titleFa: string;
  description: string;
  shadowColor: string;
  image: FileList;
};
type ContentItem = Pick<Article, "id" | "title" | "image" | "createdAt"> & {
  slug?: string;
  titleFa?: string | null;
  description?: string;
  shadowColor?: string;
  content?: string;
};
function useContentPanel() {
  const panel = usePanel();
  return { ...panel, page: panel.page as Content };
}

const ArticleForm = dynamic(() => import("./Articles/ArticleForm"));

function ContentForm({ item, onClose }: { item: Partial<ContentItem>; onClose: () => void }) {
  const { t, locale, message, page } = useContentPanel();
  const client = useQueryClient();
  const category = page === "categories";
  const {
    register,
    handleSubmit,
    formState: { isDirty, isSubmitting, errors, dirtyFields },
  } = useForm<ContentValues>({
    defaultValues: {
      title: item.title ?? "",
      titleFa: item.titleFa ?? "",
      slug: item.slug ?? "",
      description: item.description ?? "",
      shadowColor: item.shadowColor ?? "",
    },
  });
  const close = useDraft(isDirty, isSubmitting, onClose);
  const { uploadProductImage } = useUploadProductImages();
  const [failure, setFailure] = useState("");
  async function submit(values: ContentValues) {
    setFailure("");
    try {
      const data: Partial<ContentItem> & { imageId?: string } = {};
      for (const field of ["title", "slug", "description", "shadowColor"] as const) {
        if (dirtyFields[field] && values[field]) data[field] = values[field].trim();
      }
      if (category && dirtyFields.titleFa) data.titleFa = values.titleFa.trim() || null;
      if (values.image?.length) data.imageId = (await uploadProductImage({ fileBody: values.image[0] })).id;
      if (!Object.keys(data).length) return onClose();
      await saveContent(page, item.id, data);
      await client.invalidateQueries({ queryKey: ["admin", page] });
      if (category)
        await Promise.all(
          [["submenu"], ["admin", "products"], ["products"]].map((queryKey) =>
            client.invalidateQueries({ queryKey }),
          ),
        );
      toast.success(t.saved);
      onClose();
    } catch (error) {
      setFailure(message(error));
    }
  }
  const required = { required: t.required, validate: (v: string) => !!v.trim() || t.required };
  return (
    <Modal title={(item.id ? t.edit : t.create) + " · " + t[page]} locale={locale} wide onClose={close}>
      <form noValidate onSubmit={handleSubmit(submit)}>
        <fieldset disabled={isSubmitting} className="fields min-w-0">
          <FormField
            required
            label={category ? t.englishTitle : t.title}
            data-initial-focus
            dir={category ? "ltr" : "auto"}
            maxLength={category ? 200 : 250}
            registration={register("title", required)}
            error={errors.title}
          />
          {category && (
            <>
              <FormField
                label={t.persianTitle}
                lang="fa"
                dir="rtl"
                maxLength={200}
                registration={register("titleFa")}
                error={errors.titleFa}
              />
              <small className="col-span-full">{t.titleFallback}</small>
              <FormField
                required
                label={t.slug}
                dir="ltr"
                maxLength={200}
                registration={register("slug", {
                  required: t.required,
                  validate: (v) => v === item.slug || /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(v) || t.slugHint,
                })}
                error={errors.slug}
              />
            </>
          )}
          {page === "features" && (
            <FormField label={t.shadow} type="color" registration={register("shadowColor")} />
          )}
          {["faqs", "features"].includes(page) && (
            <div className="col-span-full">
              <FormField
                required
                label={t.description}
                as="textarea"
                dir="auto"
                rows={5}
                maxLength={10000}
                registration={register("description", required)}
                error={errors.description}
              />
            </div>
          )}
          {page !== "faqs" && (
            <div className="col-span-full">
              <ImageField
                name="image"
                register={register}
                label={t.image}
                current={item.image?.url}
                error={errors.image}
              />
            </div>
          )}
        </fieldset>
        {failure && <p role="alert">{failure}</p>}
        <div className="editor-bar mt-4">
          {isDirty && <small className="me-auto">{t.draft}</small>}
          <button type="button" className="btn" disabled={isSubmitting} onClick={close}>
            {t.cancel}
          </button>
          <button className="btn primary" disabled={isSubmitting}>
            {isSubmitting ? t.saving : item.id ? t.save : t.create}
          </button>
        </div>
      </form>
    </Modal>
  );
}

function ContentRow({ item, edit }: { item: ContentItem; edit: (item: ContentItem) => void }) {
  const { page, locale, t, date, number } = useContentPanel();
  const { id, description, image, slug, createdAt } = item;
  const title = page === "categories" ? categoryTitle(item, locale) : item.title;
  const { run, pending, feedback } = useRowAction(
    page,
    id,
    () => removeContent(page, id),
    page === "categories" ? [["submenu"]] : [],
  );
  const name = (
    <>
      {image && (
        <MediaImage
          kind={page === "articles" ? "article" : "category"}
          src={image.url}
          className="w-16 rounded-lg"
        />
      )}
      <span>
        <strong>
          <bdi>{title}</bdi>
        </strong>
        <small>
          #{number(id)} {slug && slug !== title && slug !== item.title && <bdi>{slug}</bdi>}
          {page === "categories" && (
            <>
              {" "}
              · <bdi>{item.titleFa ? (locale === "fa" ? item.title : item.titleFa) : t.noTranslation}</bdi>
            </>
          )}
        </small>
      </span>
    </>
  );
  return (
    <tr>
      <td>
        {page === "articles" ? (
          <Link className="person" href={articlePath(id, locale)}>
            {name}
          </Link>
        ) : (
          <div className="person">{name}</div>
        )}
        {description && (
          <RowDetails target={title}>
            <p dir="auto" className="whitespace-pre-wrap leading-8">
              {description}
            </p>
          </RowDetails>
        )}
        {feedback}
      </td>
      <td>{date(createdAt)}</td>
      <td>
        <ActionsMenu
          target={title}
          pending={pending}
          items={[
            { label: t.edit, icon: FiEdit2, onSelect: () => edit(item) },
            {
              label: t.delete,
              icon: FiTrash2,
              danger: true,
              onSelect: () => run(undefined, t.delete, title + " #" + id + "\n" + t.removeHint, true),
            },
          ]}
        />
      </td>
    </tr>
  );
}

export default function ContentList() {
  const { t, page } = useContentPanel();
  const [editing, edit] = useState<Partial<ContentItem> | null>(null);
  const article = page === "articles";
  const close = () => edit(null);
  return (
    <>
      <AdminList<ContentItem>
        resource={page}
        action={
          <button className="btn primary" onClick={() => edit({})}>
            <FiPlus />
            {article ? t.newArticle : t.create}
          </button>
        }
      >
        {(rows) => (
          <table className="panel-table">
            <thead>
              <tr>
                {[t.title, t.date, t.actions].map((k) => (
                  <th key={k} scope="col">
                    {k}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((item) => (
                <ContentRow item={item} edit={edit} key={item.id} />
              ))}
            </tbody>
          </table>
        )}
      </AdminList>
      {editing &&
        (article ? (
          <ArticleForm article={editing} onClose={close} />
        ) : (
          <ContentForm item={editing} onClose={close} />
        ))}
    </>
  );
}
