import { sessionGeneration } from "@/services/authSession";
import { useState } from "react";
import { uploadProductImageApi } from "@/services/uploadProductImageApi";

// A retry of the same draft must not re-upload the successful files.
export function useUploadProductImages() {
  const [generation] = useState(sessionGeneration);
  const [uploaded] = useState(() => new WeakMap());
  async function uploadProductImage({ fileBody }) {
    if (!uploaded.has(fileBody)) {
      const media = await uploadProductImageApi({ fileBody });
      if (sessionGeneration() !== generation) throw new Error();
      uploaded.set(fileBody, media);
    }
    return uploaded.get(fileBody);
  }
  return { uploadProductImage };
}
