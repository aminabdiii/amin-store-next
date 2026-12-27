import type { ApiFailure } from "./contracts";

export class ApiError extends Error {
  statusCode: number;
  code: string;
  requestId?: string;

  constructor({
    statusCode = 0,
    code = "API_ERROR",
    message = "The request could not be completed.",
    requestId,
  }: ApiFailure = {}) {
    super(Array.isArray(message) ? message.join(". ") : message);
    this.name = "ApiError";
    this.statusCode = statusCode;
    this.code = code;
    this.requestId = requestId;
  }
}
