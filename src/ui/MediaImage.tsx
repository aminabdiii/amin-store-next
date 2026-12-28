"use client";

import { useState } from "react";
import { FiBox, FiImage, FiUser } from "react-icons/fi";

type ImageProps = {
  src?: string | null;
  alt?: string;
  kind?: "product" | "article" | "brand" | "category" | "avatar" | "feature";
  className?: string;
  loading?: "eager" | "lazy";
};

function ImageFrame({ src, alt, kind, className, loading }: ImageProps) {
  const [failed, setFailed] = useState(false);
  const avatar = kind === "avatar";
  const cover = kind === "article" || avatar;
  const Placeholder = kind === "product" ? FiBox : FiImage;
  return (
    <span
      role={alt ? "img" : undefined}
      aria-label={alt || undefined}
      aria-hidden={!alt}
      className={`relative grid shrink-0 place-items-center overflow-hidden ${kind === "article" ? "aspect-video" : "aspect-square"} ${avatar ? "rounded-full bg-[var(--soft)]" : "bg-[var(--tile)]"} ${className}`}
    >
      {src && !failed ? (
        <img
          src={src}
          alt=""
          loading={loading}
          decoding="async"
          className={`absolute inset-0 h-full w-full ${cover ? "object-cover" : "object-contain"}`}
          onError={() => setFailed(true)}
          ref={(img) => {
            if (img?.complete && !img.naturalWidth) setFailed(true);
          }}
        />
      ) : avatar ? (
        <FiUser className="size-2/3 text-[var(--ink)]" aria-hidden />
      ) : (
        <Placeholder className="h-1/4 w-1/4 text-gray-400" aria-hidden />
      )}
    </span>
  );
}

export default function MediaImage({
  src,
  alt = "",
  kind = "product",
  className = "",
  loading = "lazy",
}: ImageProps) {
  const source = typeof src === "string" ? src.trim() : "";
  return (
    <ImageFrame key={source} src={source} alt={alt} kind={kind} className={className} loading={loading} />
  );
}
