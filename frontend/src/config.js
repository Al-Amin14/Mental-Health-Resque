// Backend address. Set VITE_API_URL when building for production.
export const API_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:3003"
).replace(/\/+$/, "");
