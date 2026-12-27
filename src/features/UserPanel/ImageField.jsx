const formats = ["image/jpeg", "image/png", "image/webp"];

export default function ImageField({ register, label, name = "image", multiple = false, required = false }) {
  return (
    <label className="grid min-w-0 gap-2 font-semibold">
      {label}
      <input
        type="file"
        multiple={multiple}
        accept={formats.join(",")}
        className="min-h-12 w-full min-w-0 cursor-pointer rounded-xl border p-1 text-sm font-normal file:me-3 file:cursor-pointer file:rounded-lg file:border-0 file:bg-[var(--soft)] file:px-3 file:py-2 file:font-semibold file:text-[var(--ink)]"
        {...register(name, {
          required: required && "Choose an image.",
          validate(files) {
            for (const file of files ?? []) {
              if (!formats.includes(file.type)) return "Choose a JPEG, PNG or WebP image.";
              if (file.size > 5 * 1024 * 1024) return "Each image must be 5 MB or less.";
            }
            return true;
          },
        })}
      />
    </label>
  );
}
