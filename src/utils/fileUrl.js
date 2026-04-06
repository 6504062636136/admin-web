import api from "../api/axios";

function getDefaultFileBaseUrl() {
  const envBase = import.meta.env.VITE_FILE_BASE_URL;
  if (envBase && typeof envBase === "string") return envBase.replace(/\/+$/, "");

  try {
    const baseUrl = api?.defaults?.baseURL;
    if (baseUrl) return new URL(baseUrl).origin;
  } catch {
    // ignore
  }

  return "";
}

export function resolveFileUrl(url) {
  const value = String(url || "").trim();
  if (!value) return "";

  if (
    value.startsWith("http://") ||
    value.startsWith("https://") ||
    value.startsWith("blob:") ||
    value.startsWith("data:")
  ) {
    return value;
  }

  const base = getDefaultFileBaseUrl();
  if (!base) return value;

  if (value.startsWith("/")) return `${base}${value}`;
  return `${base}/${value}`;
}

