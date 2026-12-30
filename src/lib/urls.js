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

/**
 * Normalizes a project's repository links into a labeled list.
 *
 * Split-repository projects expose `clientGithubUrl` and `serverGithubUrl`;
 * single-repository projects use `githubUrl`. Invalid URLs are ignored.
 */
export function getProjectRepoLinks(project) {
  if (!project) return [];

  const client = isValidHttpUrl(project.clientGithubUrl)
    ? project.clientGithubUrl
    : null;
  const server = isValidHttpUrl(project.serverGithubUrl)
    ? project.serverGithubUrl
    : null;

  if (client || server) {
    const links = [];
    if (client) {
      links.push({
        key: "client",
        label: "Client",
        name: "Client GitHub",
        url: client,
      });
    }
    if (server) {
      links.push({
        key: "server",
        label: "Server",
        name: "Server GitHub",
        url: server,
      });
    }
    return links;
  }

  const source = isValidHttpUrl(project.githubUrl) ? project.githubUrl : null;
  return source
    ? [{ key: "source", label: "GitHub", name: "GitHub", url: source }]
    : [];
}
