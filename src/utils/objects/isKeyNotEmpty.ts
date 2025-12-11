export const isKeyNotEmpty = <T, U extends keyof T>(obj: T, key: U) => {
  if (!obj) {
    return false;
  }
  if (Object.hasOwn(obj, key)) {
    const { [key]: value } = obj;

    if (typeof value === 'string') {
      return value.trim() !== '';
    } else if (Array.isArray(value)) {
      return value.length > 0;
    } else if (typeof value === 'object' && value !== null) {
      return Object.keys(value).length > 0;
    } else if (typeof value === 'boolean') {
      return value;
    } else if (typeof value === 'number') {
      return true;
    }
  }

  return false;
};

export const isValueNotEmpty = (value: unknown): boolean => {
  if (value === null || value === undefined) {
    return false;
  }

  if (typeof value === 'string') {
    let newVal = value;
    newVal = value.replaceAll(/<p>\s*(<br\s*\/?>)?\s*<\/p>/gi, '');

    if (typeof newVal === 'string' && newVal.trim() === '') return false;
  }

  if (Array.isArray(value) && value.length === 0) {
    return false;
  }

  return true;
};

export const isHeadingNotEmpty = (value: any): boolean => {
  const getLabel = isKeyNotEmpty(value?.text_blk__label, 'value') && isValueNotEmpty(value?.text_blk__label?.value);
  const getTitle = isKeyNotEmpty(value?.text_blk__title, 'value') && isValueNotEmpty(value?.text_blk__title?.value);
  const getSubTitle =
    isKeyNotEmpty(value?.text_blk__sub_title, 'value') && isValueNotEmpty(value?.text_blk__sub_title?.value);
  const getDescription =
    isKeyNotEmpty(value?.text_blk__description, 'value') && isValueNotEmpty(value?.text_blk__description?.value);
  const getCtaList =
    isKeyNotEmpty(value?.text_blk__cta_list, 'linkedItems') && value?.text_blk__cta_list.linkedItems.length > 0;
  return getLabel || getTitle || getSubTitle || getDescription || getCtaList;
};
