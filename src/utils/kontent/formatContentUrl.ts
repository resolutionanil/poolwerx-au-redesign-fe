export function formatContentUrl(data) {
  if (!data.linkedItems || !Array.isArray(data.linkedItems) || data.linkedItems.length === 0) {
    return { error: 'No linked items found' };
  }
  const linkedItem = data.linkedItems[0];

  if (!linkedItem.elements) {
    return { error: 'No elements found in linked item' };
  }

  const label = linkedItem.elements.label?.value;
  const url = linkedItem.elements.url?.value;

  if (!label) {
    return { error: 'Label is missing or empty' };
  }

  if (!url) {
    return { error: 'URL is missing or empty' };
  }

  return {
    label: label,
    url: url,
  };
}
