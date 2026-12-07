/**
 * Returns true only for usable absolute http(s) URLs.
 *
 * Project data intentionally keeps placeholder values (for example
 * "YOUR_MENTORLAGBE_GITHUB_REPOSITORY_URL"), and those must never become
 * broken links in the UI.
 */
export function isValidHttpUrl(value) {
  if (typeof value !== "string") return false;

  const trimmed = value.trim();
  if (!trimmed) return false;

  try {
    const url = new URL(trimmed);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}
