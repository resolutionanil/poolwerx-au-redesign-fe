// Converts a Kontent modular_content field of this structure:
// {
//   name: 'CTA List',
//   type: 'modular_content',
//   value: [ 'button__shop_online', 'explore_our_range' ],
//   linkedItems: [
//     { elements: [Object], system: [Object] },
//     { elements: [Object], system: [Object] }
//   ]
// }
// into an array of element & system objects like:
// [
//   {  },
//   {  },
//   ...
// ]
// by mapping each linkedItem's elements to a new object in the returned array.

import type { Elements } from '@kontent-ai/delivery-sdk';

export function returnLinkedItems<U extends { elements: any; system: any }>(
  content: Elements.LinkedItemsElement<U> | undefined
): (U['elements'] & U['system'])[] | null {
  return content?.linkedItems?.length
    ? content.linkedItems.map((item) => ({ ...item.elements, ...item.system }))
    : null;
}
