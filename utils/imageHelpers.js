import path from "path";
import fs from "fs";

// Normalize image URL to be a relative path starting with '/uploads/...'
export function normalizeImageUrl(raw) {
  if (!raw) return "/uploads/default.svg";

  try {
    // If absolute URL, extract pathname
    if (raw.startsWith("http://") || raw.startsWith("https://")) {
      try {
        const u = new URL(raw);
  return u.pathname || "/uploads/default.svg";
      } catch (e) {
        // fallback
        return raw.includes("/uploads/")
          ? raw.slice(raw.indexOf("/uploads/"))
          : "/uploads/default.svg";
      }
    }

    // Already a path
    if (raw.startsWith("/")) return raw;

    // No leading slash
    return "/" + raw;
  } catch (err) {
  return "/uploads/default.svg";
  }
}

// Check file exists in uploads folder
export function fileExistsInUploads(projectRoot, relPath) {
  // relPath expected like '/uploads/filename.ext' or 'uploads/filename.ext'
  const clean = relPath.startsWith("/") ? relPath.slice(1) : relPath;
  const abs = path.join(projectRoot, clean);
  return fs.existsSync(abs);
}
