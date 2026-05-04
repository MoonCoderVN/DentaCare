const BASE_URL =
  import.meta.env.VITE_API_URL?.replace("/api", "") || "http://localhost:5002";

export function getUploadUrl(path, cacheKey) {
  if (!path) return "";
  if (path.startsWith("http")) return path;

  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  const url = `${BASE_URL}${normalizedPath}`;
  return cacheKey ? `${url}?v=${encodeURIComponent(cacheKey)}` : url;
}
