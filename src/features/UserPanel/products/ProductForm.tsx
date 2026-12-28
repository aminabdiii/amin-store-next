import type { RegisterOptions } from "react-hook-form";
import type { ProductValues } from "./productPayload";
import type { Category, Product } from "@/lib/contracts";
import { categoryTitle } from "@/lib/category-title";
import { useId, useState } from "react";
import { useForm, useFieldArray, useWatch } from "react-hook-form";
import { useQueryClient } from "@tanstack/react-query";
import { FiChevronDown, FiPlus, FiTrash2 } from "react-icons/fi";
import { toast } from "react-toastify";
import { discountedPrice } from "@/utils/money";
import { catalogPriceRange } from "@/lib/catalog-query";
import { insertNewProductApi, updateProductApi } from "@/services/productsApi";
import Modal from "@/ui/dialogs/Modal";
import MediaImage from "@/ui/MediaImage";
import { usePanel } from "../usePanel";
import { useDraft } from "../useDraft";
import ImageField from "../ImageField";
import FormField from "../FormField";
import { productDefaults, productPayload, valuesOf } from "./productPayload";
import { useUploadProductImages } from "./useUploadProductImages";

function EditorSection({
  label,
  invalid,
  children,
}: {
  label: React.ReactNode;
  invalid: boolean;
  children: React.ReactNode;
}) {
  const id = useId();
  const [expanded, setExpanded] = useState(false);
  if (invalid && !expanded) setExpanded(true);
  return (
    <section className="editor-section col-span-full">
      <button
        type="button"
        aria-expanded={expanded}
        aria-controls={id}
        aria-disabled={invalid}
        onClick={() => {
          if (!invalid) setExpanded(!expanded);
        }}
      >
        <span>{label}</span>
        <FiChevronDown className="shrink-0" aria-hidden />
      </button>
      <div id={id} hidden={!expanded}>
        {children}
      </div>
    </section>
  );
}

function focusError() {
  requestAnimationFrame(() =>
    document.querySelector<HTMLElement>("dialog[open] [aria-invalid=true]")?.focus(),
  );
}

export default function ProductForm({
  product,
  categories,
  onClose,
  onCreated,
}: {
  product?: Product | null;
  categories: Category[];
  onClose: () => void;
  onCreated: (product: Product) => void;
}) {
  const { t, locale, message, money, number } = usePanel();
  const client = useQueryClient();
  const {
    register,
    handleSubmit,
    control,
    setError,
    formState: { errors, isDirty, dirtyFields, isSubmitting },
  } = useForm<ProductValues>({
    defaultValues: productDefaults(product),
    shouldFocusError: false,
  });
  const { fields, append, remove } = useFieldArray({ control, name: "options" });
  const [price, discount, options] = useWatch({ control, name: ["price", "discount", "options"] });
  const [removed, setRemoved] = useState<string[]>([]);
  const [failure, setFailure] = useState("");
  const { uploadProductImage } = useUploadProductImages();
  const dirty = isDirty || removed.length > 0;
  const close = useDraft(dirty, isSubmitting, onClose);
  const title = product ? t.editProduct : t.newProduct;
  const discountValid = (v: string) => /^\d{1,2}$/.test(v);
  const priceValid = (v: string) => !!v && !!catalogPriceRange(v, null);
  const count = options.reduce((n, group) => n * valuesOf(group).length, 1);
  function field<
    N extends "title" | "price" | "description" | "categoryId" | "shippingLeadDays" | "discount",
  >(
    name: N,
    label: string,
    rules: RegisterOptions<ProductValues, N>,
    props: Partial<React.ComponentProps<typeof FormField>> = {},
  ) {
    return (
      <FormField
        label={label}
        error={errors[name]}
        registration={register(name, rules)}
        required={!!rules.required}
        {...props}
      />
    );
  }
  async function submit(values: ProductValues) {
    setFailure("");
    if (count > 256) {
      setError("options.0.values", { message: t.variantLimit });
      focusError();
      return;
    }
    const main = values.image?.[0];
    const extras = [...(values.gallery ?? [])];
    const retained = (product?.images ?? []).filter((img, index) =>
      index ? !removed.includes(img.id) : !main,
    );
    if (retained.length + Number(!!main) + extras.length > 20) {
      setError("gallery", { message: t.maxFiles });
      focusError();
      return;
    }
    try {
      let ids;
      if (main || extras.length || removed.length) {
        ids = retained.map((img) => img.id);
        for (const file of [main, ...extras].filter(Boolean)) {
          try {
            const uploaded = await uploadProductImage({ fileBody: file });
            if (file === main) ids.unshift(uploaded.id);
            else ids.push(uploaded.id);
          } catch (error) {
            setError(file === main ? "image" : "gallery", { message: file.name + " · " + message(error) });
            focusError();
            return;
          }
        }
      }
      const payload = productPayload(values, dirtyFields, product, ids);
      if (!Object.keys(payload).length) return onClose();
      const saved = product
        ? await updateProductApi({ id: product.id, ...payload })
        : await insertNewProductApi(payload);
      await Promise.all(
        [["admin", "products"], ["admin", "overview"], ["products"], ["product-" + saved.id], ["cart"]].map(
          (queryKey) => client.invalidateQueries({ queryKey }),
        ),
      );
      toast.success(t.saved);
      if (product) onClose();
      else onCreated(saved);
    } catch (error) {
      setFailure(message(error));
    }
  }
  return (
    <Modal title={title} locale={locale} wide onClose={close}>
      <form noValidate onSubmit={handleSubmit(submit, focusError)}>
        <fieldset disabled={isSubmitting} className="fields min-w-0">
          {field(
            "title",
            t.title,
            { required: t.required, validate: (v) => !!v.trim() || t.required },
            { maxLength: 250, dir: "auto", "data-initial-focus": true },
          )}
          {field(
            "categoryId",
            t.category,
            { required: t.selectCategory },
            {
              as: "select",
              children: (
                <>
                  <option value="">{t.selectCategory}</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {categoryTitle(c, locale)}
                    </option>
                  ))}
                </>
              ),
            },
          )}
          {field(
            "price",
            t.price,
            { required: t.priceError, validate: (v) => priceValid(v) || t.priceError },
            { type: "number", step: "0.01", min: 0, dir: "ltr" },
          )}
          <label className="check self-end">
            <input type="checkbox" {...register("saleEnabled")} />
            {t.sale}
          </label>
          <div className="col-span-full">
            {field(
              "description",
              t.description,
              {},
              { as: "textarea", maxLength: 50000, rows: 3, dir: "auto" },
            )}
          </div>
          <div className="col-span-full">
            <ImageField
              name="image"
              register={register}
              required={!product}
              label={t.mainImage}
              error={errors.image}
              current={product?.images[0]?.url}
            />
          </div>
          <EditorSection
            invalid={!!(errors.discount || errors.shippingLeadDays)}
            label={
              <>
                {t.saleSettings}{" "}
                {priceValid(price) && discountValid(discount) && (
                  <span className="muted">
                    {" "}
                    · {t.finalPrice} {money(discountedPrice(price, Number(discount)))}
                  </span>
                )}
              </>
            }
          >
            <div className="fields">
              {field(
                "discount",
                t.discount,
                { validate: (v) => discountValid(v) || t.discountError },
                { type: "number", min: 0, max: 99 },
              )}
              {field(
                "shippingLeadDays",
                t.deliveryDays,
                {
                  required: t.daysError,
                  validate: (v) => (Number.isInteger(+v) && +v >= 1 && +v <= 365) || t.daysError,
                },
                { type: "number", min: 1, max: 365 },
              )}
              <label className="check">
                <input type="checkbox" {...register("isPreSale")} />
                {t.preSale}
              </label>
            </div>
          </EditorSection>
          <EditorSection
            invalid={!!errors.gallery}
            label={
              <>
                {t.gallery} · {number(Math.max(0, (product?.images.length ?? 0) - 1 - removed.length))}
              </>
            }
          >
            <div className="row-actions mb-3">
              {product?.images.slice(1).map((img) => {
                const hidden = removed.includes(img.id);
                return (
                  <div key={img.id}>
                    <MediaImage
                      src={img.url}
                      className={"size-16 rounded-lg " + (hidden ? "opacity-40" : "")}
                    />
                    <button
                      type="button"
                      className="text-button"
                      onClick={() =>
                        setRemoved(hidden ? removed.filter((id) => id !== img.id) : [...removed, img.id])
                      }
                    >
                      {hidden ? t.undo : t.remove}
                    </button>
                  </div>
                );
              })}
            </div>
            <ImageField
              register={register}
              label={t.extraImages}
              name="gallery"
              multiple
              error={errors.gallery}
            />
            <p className="muted">{t.maxFiles}</p>
          </EditorSection>
          <EditorSection
            invalid={!!errors.options}
            label={
              <>
                {t.options} · {number(count)}
              </>
            }
          >
            <p className="muted">{t.used}</p>
            {fields.map((group, i) => (
              <div key={group.id} className="fields my-4 border-b pb-3">
                <FormField
                  label={t.optionKey}
                  error={errors.options?.[i]?.name}
                  dir="ltr"
                  maxLength={100}
                  registration={register(`options.${i}.name`, {
                    validate: (v, data) =>
                      (/^[a-z][a-z0-9_]*$/.test(v) &&
                        data.options.filter((g) => g.name === v).length === 1) ||
                      t.invalidKey,
                  })}
                />
                <FormField
                  label={t.values}
                  error={errors.options?.[i]?.values}
                  dir="auto"
                  registration={register(`options.${i}.values`, {
                    validate: (_, data) => {
                      const list = valuesOf(data.options[i]);
                      return (
                        (list.length <= 50 &&
                          list.every((item) => item && item.length <= 150) &&
                          new Set(list).size === list.length) ||
                        t.invalidValues
                      );
                    },
                  })}
                />
                <button
                  type="button"
                  className="text-button justify-self-start danger"
                  onClick={() => remove(i)}
                >
                  <FiTrash2 />
                  {t.remove}
                </button>
              </div>
            ))}
            <button
              type="button"
              className="btn mt-3"
              disabled={fields.length >= 6}
              onClick={() => append({ name: "", values: "" })}
            >
              <FiPlus />
              {t.addOption}
            </button>
          </EditorSection>
        </fieldset>
        <div className="editor-bar mt-4">
          {failure && (
            <p role="alert" className="w-full">
              {failure}
            </p>
          )}
          {dirty && <small className="me-auto">{t.draft}</small>}
          <button type="button" className="btn" disabled={isSubmitting} onClick={close}>
            {t.cancel}
          </button>
          <button className="btn primary" disabled={isSubmitting || (!!product && !dirty)}>
            {isSubmitting ? t.saving : product ? t.save : t.create}
          </button>
        </div>
      </form>
    </Modal>
  );
}
