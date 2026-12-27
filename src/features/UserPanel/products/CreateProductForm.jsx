import Toggle from "@/ui/Toggle";
import ProductFields from "./ProductFields";
import { useForm, useWatch } from "react-hook-form";
import ProductsInputBox from "./ProductsInputBox";
import { useState } from "react";
import { HiPlus } from "react-icons/hi2";
import { toast } from "react-toastify";
import { useUploadProductImages } from "./useUploadProductImages";
import { useInsertProduct } from "./useInertProduct";

function CreateProductForm({ categories }) {
  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { isSubmitting },
  } = useForm();
  const { uploadProductImage } = useUploadProductImages();
  const { insetNewProduct, isPending } = useInsertProduct();
  const [open, setOpen] = useState(false);
  function handleClose() {
    reset();
    setOpen(false);
  }
  function handleOpen() {
    setOpen(true);
  }

  async function createProductHandler(values) {
    const { title, postType, price, discount, category, description, isAvailable, isPreSale } = values;
    const files = [values.image[0], ...values.otherImages];
    if (files.length > 20) return toast.error("Choose at most 20 product images.");
    const options = [
      ["colors", values.isDiffrentColors && values.colors],
      ["warranty", values.isDiffrentWarranty && values.guarantees],
      ["sizes", values.isDiffrentSizes && values.sizes],
    ]
      .filter(([, value]) => value)
      .map(([name, value]) => ({
        name,
        values: [
          ...new Set(
            value
              .split(/[,،]/)
              .map((item) => item.trim())
              .filter(Boolean),
          ),
        ],
      }));
    if (
      options.some(
        ({ values }) => !values.length || values.length > 50 || values.some((value) => value.length > 150),
      )
    )
      return toast.error("Enter 1 to 50 distinct values per option, each up to 150 characters.");
    try {
      const uploadedImages = await Promise.all(files.map((file) => uploadProductImage({ fileBody: file })));
      await insetNewProduct(
        {
          title,
          shippingLeadDays: Number(postType) || 1,
          price: String(price),
          discount: discount ? Number(discount) : 0,
          categoryId: Number(category),
          description,
          isPreSale,
          saleEnabled: isAvailable,
          options,
          imageIds: uploadedImages.map(({ id }) => id),
        },
        {
          onSuccess() {
            handleClose();
            toast.success("Product created. Add stock to make it available.");
          },
        },
      );
    } catch (error) {
      toast.error(error.message);
    }
  }

  function createProductErrorHandler(errors) {
    for (let error in errors) {
      toast.error(errors[error].message);
    }
  }

  const isDiffrentColors = useWatch({ control, name: "isDiffrentColors" });
  const isDiffrentWarranty = useWatch({ control, name: "isDiffrentWarranty" });
  const isDiffrentSizes = useWatch({ control, name: "isDiffrentSizes" });

  return (
    <div className="flex flex-col gap-10">
      <div className="flex justify-center md:justify-start">
        <button
          className="action"
          disabled={isSubmitting}
          aria-expanded={open}
          onClick={open ? handleClose : handleOpen}
        >
          <span>
            <HiPlus size={20} />
          </span>
          <span>Add product</span>
        </button>
      </div>
      {open && (
        <form
          onSubmit={handleSubmit(createProductHandler, createProductErrorHandler)}
          className="grid grid-cols-1 gap-5 rounded-lg bg-white p-1  xs:grid-cols-2"
        >
          <ProductFields register={register} categories={categories} />
          <>
            <div className="grid gap-x-6 text-sm font-medium xs:col-span-2 md:grid-cols-3">
              <label className="flex min-h-14 cursor-pointer items-center justify-between gap-2 border-b">
                Color options
                <Toggle {...register("isDiffrentColors")} />
              </label>
              <label className="flex min-h-14 cursor-pointer items-center justify-between gap-2 border-b">
                Warranty options
                <Toggle {...register("isDiffrentWarranty")} />
              </label>
              <label className="flex min-h-14 cursor-pointer items-center justify-between gap-2 border-b">
                Size options
                <Toggle {...register("isDiffrentSizes")} />
              </label>
            </div>

            {(isDiffrentColors || isDiffrentSizes || isDiffrentWarranty) && (
              <p className="text-sm text-[var(--muted)] xs:col-span-2">Separate option values with commas.</p>
            )}
            {isDiffrentColors && (
              <ProductsInputBox
                title={"color"}
                type="text"
                register={register("colors", {
                  required: "color field is required",
                })}
              />
            )}
            {isDiffrentWarranty && (
              <ProductsInputBox
                title={"warranty"}
                type="text"
                register={register("guarantees", {
                  required: "warranty field is required",
                })}
              />
            )}
            {isDiffrentSizes && (
              <ProductsInputBox
                title={"size"}
                type="text"
                register={register("sizes", {
                  required: "Enter a size.",
                })}
              />
            )}
          </>
          <>
            {/* buttons */}
            <div className="flex flex-wrap justify-center gap-3 font-semibold xs:col-span-2">
              <button disabled={isPending || isSubmitting} className="action" type="submit">
                Create product
              </button>
              <button
                className="action secondary"
                disabled={isSubmitting}
                onClick={handleClose}
                type="button"
              >
                Cancel
              </button>
            </div>
          </>
        </form>
      )}
    </div>
  );
}

export default CreateProductForm;
