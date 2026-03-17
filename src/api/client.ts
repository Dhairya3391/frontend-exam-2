import axios from "axios";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

if (!API_BASE_URL) {
  throw new Error(
    "Missing VITE_API_BASE_URL. Set it in your environment before starting the app.",
  );
}

export const API_FORBIDDEN_EVENT = "cms:forbidden";

let tokenProvider: (() => string | null) | null = null;
let unauthorizedHandler: (() => void) | null = null;

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

export const configureApiClient = (options: {
  getToken: () => string | null;
  onUnauthorized: () => void;
}): void => {
  tokenProvider = options.getToken;
  unauthorizedHandler = options.onUnauthorized;
};

apiClient.interceptors.request.use((config) => {
  const token = tokenProvider?.();

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error?.response?.status;

    if (status === 401) {
      unauthorizedHandler?.();
    }

    if (status === 403) {
      window.dispatchEvent(new Event(API_FORBIDDEN_EVENT));
    }

    return Promise.reject(error);
  },
);
