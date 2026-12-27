import ProductFields from "./ProductFields";
import Inventory from "./Inventory";
import QueryError from "../../../ui/QueryError";
import Modal from "@/ui/dialogs/Modal";
import PageLoader from "@/ui/PageLoader";
import { useEffect, useRef, useState } from "react";
import { useFieldArray, useForm } from "react-hook-form";
import { useCategories } from "../../../hooks/useCategories";
import { useProductInformation } from "./useProductInformation";
import { FiX } from "react-icons/fi";
import { toast } from "react-toastify";
import { useUploadProductImages } from "./useUploadProductImages";
import { useUpdateProduct } from "./useUpdateProduct";

import ProductsInputBox from "./ProductsInputBox";
import { submitProductUpdate } from "./productPayload";
import ProductImage from "../../../ui/ProductImage";

function EditProductModal({ onClose, isOpenEditModal }) {
  const [deletedImageList, setDeletedImageList] = useState([]);

  const {
    handleSubmit,
    register,
    control,
    formState: { isSubmitting },
  } = useForm();
  const { fields: optionGroups, append, remove, replace } = useFieldArray({ control, name: "optionGroups" });
  const initialized = useRef();

  const {
    product,
    error: productError,
    refetch: refetchProduct,
    isLoading: gettingProductInformation,
  } = useProductInformation({ id: isOpenEditModal });
  const {
    categories,
    error: categoriesError,
    refetch: refetchCategories,
    isLoading: gettingCategories,
  } = useCategories();
  const { uploadProductImage } = useUploadProductImages();
  const { updateProduct } = useUpdateProduct();
  useEffect(() => {
    if (product && initialized.current !== product.id) {
      initialized.current = product.id;
      replace(
        (product.options ?? []).map((option) => ({
          name: option.name,
          values: option.values.map((value) => value.value).join(", "),
        })),
      );
    }
  }, [product, replace]);
  const isLoading = gettingProductInformation || gettingCategories;

  if (isLoading) {
    return (
      <Modal wide title="Edit product" onClose={onClose}>
        <PageLoader />
      </Modal>
    );
  }

  if (productError || categoriesError || !product)
    return (
      <Modal wide title="Edit product" onClose={onClose}>
        <div className="mx-auto max-w-xl">
          <QueryError
            onRetry={() => {
              refetchProduct();
              refetchCategories();
            }}
          />
        </div>
      </Modal>
    );

  const { title, images = [] } = product;
  const image = images?.[0]?.url;
  const otherImages = (images ?? []).slice(1);
  async function editProductHandler(values) {
    try {
      await submitProductUpdate({
        product,
        values,
        upload: (file) => uploadProductImage({ fileBody: file }),
        save: updateProduct,
        deletedImageUrls: deletedImageList,
      });
      onClose();
    } catch (error) {
      toast.error(error.message);
    }
  }

  // error handler
  function editProductErrorHandler(errors) {
    for (let key in errors) {
      toast.error(errors[key].message);
    }
  }

  return (
    <Modal wide title="Edit product" onClose={onClose}>
      <div>
        <Inventory variants={product.variants ?? []} />
        <form
          onSubmit={handleSubmit(editProductHandler, editProductErrorHandler)}
          className="grid grid-cols-1 gap-5 rounded-lg bg-white p-1  xs:grid-cols-2"
        >
          <ProductFields register={register} categories={categories} product={product} />
          <>
            <div className="flex w-full flex-col justify-between gap-3 xs:col-span-2 xs:flex-row">
              <div className="basis-1/2">
                <ProductImage src={image} className="h-14 w-14" alt={title} />
              </div>
              <div className="flex basis-1/2 flex-wrap gap-2">
                {otherImages?.map((image, index) => (
                  <div
                    key={image.id}
                    className={`relative h-14 w-14 ${deletedImageList.includes(image.url) ? "hidden" : "block"}`}
                  >
                    <ProductImage src={image.url} className="h-full w-full" alt={`photo-${index}`} />
                    <button
                      type="button"
                      onClick={() => setDeletedImageList((list) => [...list, image.url])}
                      className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 cursor-pointer rounded-full bg-white/50 p-0.5"
                    >
                      <FiX />
                      <span className="sr-only">Remove image</span>
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </>
          <>
            <div className="space-y-3 xs:col-span-2">
              <h3 className="font-semibold">Product options</h3>
              <p className="text-sm text-neutral-500">
                Options can only change before inventory or cart/order usage. Leave them unchanged for
                existing variants.
              </p>
              {optionGroups.map((field, index) => (
                <div key={field.id} className="grid grid-cols-1 gap-2 xs:grid-cols-2">
                  <ProductsInputBox
                    title={`Option ${index + 1} name`}
                    type="text"
                    register={register(`optionGroups.${index}.name`, {
                      required: "Enter an option name.",
                      pattern: {
                        value: /^[a-z][a-z0-9_]*$/,
                        message: "Use lowercase letters, numbers and underscores.",
                      },
                    })}
                  />
                  <ProductsInputBox
                    title={`Option ${index + 1} values`}
                    type="text"
                    register={register(`optionGroups.${index}.values`, {
                      required: "Enter comma-separated values.",
                    })}
                  />
                  <button type="button" className="text-sm text-red-600" onClick={() => remove(index)}>
                    Remove option
                  </button>
                </div>
              ))}
              <button
                type="button"
                disabled={optionGroups.length >= 6}
                className="rounded border px-3 py-2"
                onClick={() => append({ name: "", values: "" })}
              >
                Add option
              </button>
            </div>
          </>
          <>
            {/* buttons */}
            <div className="flex flex-wrap justify-center gap-3 font-semibold xs:col-span-2">
              <button className="action" type="submit" disabled={isSubmitting}>
                Save changes
              </button>
              <button className="action secondary" onClick={onClose} type="button">
                Cancel
              </button>
            </div>
          </>
        </form>
      </div>
    </Modal>
  );
}

export default EditProductModal;
