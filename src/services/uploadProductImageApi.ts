import type { Media } from "@/lib/contracts";
import { request } from "./apiClient";
export function uploadProductImageApi({ fileBody }: { fileBody: File }) {
  const body = new FormData();
  body.append("file", fileBody);
  return request<Media>("/media/images", { method: "POST", body });
}
