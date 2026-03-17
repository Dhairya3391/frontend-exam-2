import { AxiosError } from "axios";
import type { ApiErrorBody } from "./types";

export type ApiError = {
  status: number;
  message: string;
  details?: unknown;
};

export type ApiErrorKind =
  | "validation"
  | "unauthorized"
  | "forbidden"
  | "not_found"
  | "server"
  | "unknown";

export type ApiErrorPresentation = {
  status: number;
  kind: ApiErrorKind;
  title: string;
  message: string;
  tone: "error" | "warning" | "neutral";
};

export const normalizeApiError = (error: unknown): ApiError => {
  if (error instanceof AxiosError) {
    const status = error.response?.status ?? 500;
    const data = error.response?.data as ApiErrorBody | undefined;
    return {
      status,
      message: data?.error ?? data?.message ?? error.message,
      details: error.response?.data,
    };
  }

  return {
    status: 500,
    message: "Unexpected error",
    details: error,
  };
};

const classifyKind = (status: number): ApiErrorKind => {
  if (status === 400) return "validation";
  if (status === 401) return "unauthorized";
  if (status === 403) return "forbidden";
  if (status === 404) return "not_found";
  if (status >= 500) return "server";
  return "unknown";
};

export const getApiErrorPresentation = (
  error: unknown,
  options?: {
    resourceName?: string;
    fallbackMessage?: string;
  },
): ApiErrorPresentation => {
  const normalized = normalizeApiError(error);
  const kind = classifyKind(normalized.status);

  if (kind === "validation") {
    return {
      status: normalized.status,
      kind,
      title: "Validation Error",
      message:
        normalized.message ||
        options?.fallbackMessage ||
        "Please review your input and try again.",
      tone: "warning",
    };
  }

  if (kind === "unauthorized") {
    return {
      status: normalized.status,
      kind,
      title: "Session Expired",
      message: "Your session has expired. Please login again.",
      tone: "warning",
    };
  }

  if (kind === "forbidden") {
    return {
      status: normalized.status,
      kind,
      title: "Access Denied",
      message: "You do not have permission to perform this action.",
      tone: "warning",
    };
  }

  if (kind === "not_found") {
    return {
      status: normalized.status,
      kind,
      title: `${options?.resourceName ?? "Resource"} Not Found`,
      message:
        options?.fallbackMessage ??
        `The requested ${options?.resourceName?.toLowerCase() ?? "resource"} does not exist.`,
      tone: "neutral",
    };
  }

  if (kind === "server") {
    return {
      status: normalized.status,
      kind,
      title: "Server Error",
      message: "The server could not process your request. Please try again.",
      tone: "error",
    };
  }

  return {
    status: normalized.status,
    kind,
    title: "Request Failed",
    message:
      normalized.message ||
      options?.fallbackMessage ||
      "Something went wrong. Please try again.",
    tone: "error",
  };
};

export const isDuplicateLikeError = (error: unknown): boolean => {
  const normalized = normalizeApiError(error);
  return /duplicate|already exists|already added|already created/i.test(
    normalized.message,
  );
};
