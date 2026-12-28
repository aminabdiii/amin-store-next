import type { FieldError, FieldValues, Path, UseFormRegister } from "react-hook-form";
import { useState, useEffect, useId } from "react";
import { FiUpload } from "react-icons/fi";
import MediaImage from "@/ui/MediaImage";
import { usePanel } from "./usePanel";

const formats = ["image/jpeg", "image/png", "image/webp"];

export default function ImageField<T extends FieldValues>({
  register,
  label,
  name,
  multiple = false,
  required = false,
  error,
  current,
}: {
  register: UseFormRegister<T>;
  name: Path<T>;
  label: string;
  multiple?: boolean;
  required?: boolean;
  error?: FieldError;
  current?: string | null;
}) {
  const { t, number } = usePanel();
  const [images, setImages] = useState<{ name: string; url: string }[]>([]);
  const id = useId();
  useEffect(() => () => images.forEach(({ url }) => URL.revokeObjectURL(url)), [images]);
  return (
    <div className="field">
      <label htmlFor={id}>
        {label}
        {required ? " *" : ""}
      </label>
      <div className="image-picker">
        <FiUpload aria-hidden />
        <span>{multiple ? t.chooseImages : t.chooseImage}</span>
        {images.length > 0 && (
          <bdi className="muted min-w-0 truncate">
            {images.length === 1 ? images[0].name : number(images.length)}
          </bdi>
        )}
        <input
          id={id}
          type="file"
          multiple={multiple}
          accept={formats.join(",")}
          aria-required={required}
          aria-invalid={!!error}
          aria-describedby={id + "-hint"}
          {...register(name, {
            onChange: (e) =>
              setImages(
                [...e.target.files]
                  .filter((f) => formats.includes(f.type) && f.size <= 5 * 1024 * 1024)
                  .slice(0, 20)
                  .map((f) => ({ name: f.name, url: URL.createObjectURL(f) })),
              ),
            required: required && t.imageRequired,
            validate(files: FileList) {
              for (const file of files ?? []) {
                if (!formats.includes(file.type)) return t.imageFormat;
                if (file.size > 5 * 1024 * 1024) return t.imageLimit;
              }
              return true;
            },
          })}
        />
      </div>
      <div id={id + "-hint"}>
        {error ? <p role="alert">{error.message}</p> : <small>{t.imageHint}</small>}
      </div>
      <div className="row-actions empty:hidden">
        {(images.length ? images.map(({ url }) => url) : current ? [current] : []).map((src) => (
          <MediaImage key={src} src={src} alt={label} className="size-16 rounded-lg" />
        ))}
      </div>
    </div>
  );
}
