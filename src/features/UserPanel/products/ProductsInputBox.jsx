import { useId } from "react";
function ProductsInputBox({ title, type, register, defaultValue }) {
  const id = useId();
  return (
    <div className="flex w-full flex-col gap-2">
      <label className="font-semibold first-letter:uppercase" htmlFor={id}>
        {title}
      </label>
      <input
        className="w-full rounded-xl border p-3 text-base"
        id={id}
        name={title}
        type={type}
        step={title === "price" ? "0.01" : undefined}
        defaultValue={defaultValue}
        placeholder={`Enter ${title}`}
        {...register}
      />
    </div>
  );
}

export default ProductsInputBox;
