import type { Link } from '~/models';

type LinkType = Link['elements'];

export function createLink(link: LinkType): { label: string; url: string } {
  if (!link?.url?.value) {
    return {
      label: '',
      url: '#',
    };
  }

  return {
    label: link?.label.value || '',
    url: link?.url?.value || '',
  };
}
