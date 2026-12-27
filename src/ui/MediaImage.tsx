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
  const cover = kind === "article" || kind === "avatar";
  const Placeholder = kind === "avatar" ? FiUser : kind === "product" ? FiBox : FiImage;
  return (
    <span
      role={alt ? "img" : undefined}
      aria-label={alt || undefined}
      aria-hidden={!alt}
      className={`relative grid shrink-0 place-items-center overflow-hidden bg-[var(--tile)] ${kind === "article" ? "aspect-video" : "aspect-square"} ${kind === "avatar" ? "rounded-full" : ""} ${className}`}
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
