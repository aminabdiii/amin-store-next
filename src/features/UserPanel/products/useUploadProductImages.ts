import type { Media } from "@/lib/contracts";
import { sessionGeneration } from "@/services/authSession";
import { useState } from "react";
import { uploadProductImageApi } from "@/services/uploadProductImageApi";

// A retry of the same draft must not re-upload the successful files.
export function useUploadProductImages() {
  const [generation] = useState(sessionGeneration);
  const [uploaded] = useState(() => new WeakMap<File, Media>());
  async function uploadProductImage({ fileBody }: { fileBody: File }) {
    const cached = uploaded.get(fileBody);
    if (cached) return cached;
    const media = await uploadProductImageApi({ fileBody });
    if (sessionGeneration() !== generation) throw new Error();
    uploaded.set(fileBody, media);
    return media;
  }
  return { uploadProductImage };
}
