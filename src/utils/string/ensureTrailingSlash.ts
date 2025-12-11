/**
 * Ensures a URL has a trailing slash
 * @param url - The URL to process
 * @returns URL with trailing slash
 */
export function ensureTrailingSlash(url: string): string {
  if (!url) return url;

  if (url.length === 0) return url;

  // Don't add trailing slash to external URLs, email, tel, or hash links
  if (url.includes('://') || url.startsWith('mailto:') || url.startsWith('tel:') || url.startsWith('#')) {
    return url;
  }

  // Don't add trailing slash to file extensions
  if (url.match(/\.[a-zA-Z0-9]+$/)) {
    return url;
  }

  // Add trailing slash if it doesn't exist
  return url.endsWith('/') ? url : `${url}/`;
}
