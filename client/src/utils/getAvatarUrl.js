/**
 * getAvatarUrl — chuyển đổi avatar path thành URL đầy đủ
 *
 * Xử lý 3 trường hợp:
 *  1. undefined/null → trả về chuỗi rỗng để UI fallback sang avatar chữ cái
 *  2. URL đầy đủ (http/https) → trả về nguyên vẹn (external / cloudinary)
 *  3. Relative path (/uploads/...) → prepend BASE_URL của server
 */
const BASE_URL =
  import.meta.env.VITE_API_URL?.replace("/api", "") || "http://localhost:5002";

export function getAvatarUrl(avatar, seed = "default", cacheKey) {
  if (!avatar) {
    return "";
  }
  if (avatar.startsWith("http")) {
    return avatar;
  }
  const normalizedPath = avatar.startsWith("/") ? avatar : `/${avatar}`;
  const url = `${BASE_URL}${normalizedPath}`;
  return cacheKey ? `${url}?v=${encodeURIComponent(cacheKey)}` : url;
}
