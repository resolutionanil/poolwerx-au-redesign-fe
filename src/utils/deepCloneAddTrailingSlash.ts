const BASE_URL = import.meta.env.PUBLIC_BASE_URL;

type LinkType = 'email' | 'url' | 'story' | 'asset';

/**
 * Deep clones an object and adds trailing slashes to href values based on linktype rules
 * @param obj - The object to clone and process
 * @param options - Processing options including current domain
 * @returns A new object with trailing slashes added according to linktype rules
 */
export function deepCloneAndUpdateHrefs<T>(obj: T): T {
  // Handle null and undefined
  if (obj === null || obj === undefined) {
    return obj;
  }

  // Handle primitive types
  if (typeof obj !== 'object') {
    return obj;
  }

  // Handle arrays
  if (Array.isArray(obj)) {
    return obj.map((item) => deepCloneAndUpdateHrefs(item)) as unknown as T;
  }

  // Handle objects
  const cloned: Record<string, any> = {};

  for (const key in obj) {
    if (Object.prototype.hasOwnProperty.call(obj, key)) {
      const value = obj[key];

      if (key === 'href' && typeof value === 'string') {
        const linktype = (obj as any).linktype as LinkType;
        cloned[key] = processHref(value, linktype);
      } else {
        cloned[key] = deepCloneAndUpdateHrefs(value);
      }
    }
  }

  return cloned as T;
}

/**
 * Check if a URL is external by looking for http/https protocols and www
 */
function isExternalUrl(href: string): boolean {
  const lowerHref = href.toLowerCase();
  return lowerHref.startsWith('http://') || lowerHref.startsWith('https://') || lowerHref.startsWith('www.');
}

/**
 * Process href based on linktype and domain rules
 */
function processHref(href: string, linktype: LinkType): string {
  const local = ['au', 'nz', 'us'];

  // Check if href already ends with a trailing slash
  if (href.endsWith('/')) {
    // return href;
  }

  // Check for mailto: or tel: prefixes
  if (href.startsWith('mailto:') || href.startsWith('tel:')) {
    return href;
  }

  // Remove any existing trailing slashes first
  let cleanHref = href.replace(/\/+$/, '');

  // Remove any initial slash if any
  cleanHref = cleanHref.replace(/^\/+/, '');

  switch (linktype) {
    case 'email':
    case 'asset':
      return href; // Return original href without modification

    case 'url': {
      try {
        // If it's an external URL, return as is
        if (isExternalUrl(cleanHref)) {
          return href;
        }
        // For internal URLs, add trailing slash
        // Implement only if local value is available
        if (local.includes(cleanHref?.split('/')[0])) {
          return `${BASE_URL}${cleanHref?.split('/').slice(1).join('/')}/`;
        }
        return `${BASE_URL}${cleanHref}/`;
      } catch {
        // If URL parsing fails (relative URL), add trailing slash
        return `${cleanHref}/`;
      }
    }

    case 'story': {
      return `${BASE_URL}${cleanHref?.split('/').slice(1).join('/')}/`;
      // return `${cleanHref}/`;
    }

    default:
      return href; // Return original href for unknown linktypes
  }
}
