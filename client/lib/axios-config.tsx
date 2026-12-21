import axios from "axios";

export const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

// CSRF token is kept in memory, not localStorage.
let csrfToken: string | null = null;
let csrfPromise: Promise<string> | null = null;

export const getCsrfToken = async (): Promise<string> => {
  if (csrfToken) return csrfToken;

  // Prevent simultaneous requests from generating multiple CSRF tokens.
  if (!csrfPromise) {
    csrfPromise = api
      .get<{ csrfToken: string }>("/auth/csrf")
      .then((response) => {
        csrfToken = response.data.csrfToken;
        return csrfToken;
      })
      .finally(() => {
        csrfPromise = null;
      });
  }

  return csrfPromise;
};

const unsafeMethods = ["post", "put", "patch", "delete"];

api.interceptors.request.use(async (config) => {
  const method = config.method?.toLowerCase();

  if (method && unsafeMethods.includes(method)) {
    const token = await getCsrfToken();

    config.headers.set("X-CSRF-Token", token);
  }

  return config;
});
