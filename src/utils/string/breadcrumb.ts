export type BreadCrumbLinkFormat = 'lower' | 'capitalized' | 'sentence';

const findSeparator = (path: string): string | undefined => {
  const separators = ['-', '_'];
  for (const separator of separators) {
    if (path.includes(separator)) {
      return separator;
    }
  }
};

const unSlugTrimmed = (path: string): string => {
  const separator = findSeparator(path);
  if (separator) {
    return path.split(separator).join(' ').trim();
  }
  return path;
};

const formatLinkText = (path: string, format?: BreadCrumbLinkFormat) => {
  const slugToFormat = unSlugTrimmed(path);

  switch (format) {
    case 'lower':
      return slugToFormat.toLowerCase();

    case 'capitalized':
      return slugToFormat
        .split(' ')
        .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
        .join(' ');

    case 'sentence':
      return slugToFormat.charAt(0).toUpperCase() + slugToFormat.slice(1);

    default:
      return path;
  }
};

export { formatLinkText };
