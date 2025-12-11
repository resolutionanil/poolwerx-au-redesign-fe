import { createDeliveryClient } from '@kontent-ai/delivery-sdk';

const defaultLang = 'en-au';
const collection = 'imf';

export const acceptedTypes = ['page', 'article', 'product', 'recipe'];

// creates a delivery client instance
export const deliveryClient = createDeliveryClient<any>({
  environmentId: import.meta.env.PUBLIC_KONTENT_ENVIRONMENT_ID,
  previewApiKey: import.meta.env.KONTENT_PREVIEW_API_KEY,
  secureApiKey: import.meta.env.KONTENT_SECURE_API_KEY,
  defaultQueryConfig: {
    useSecuredMode: import.meta.env.PUBLIC_IS_PREVIEW_MODE === 'false' ? true : false,
    usePreviewMode: import.meta.env.PUBLIC_IS_PREVIEW_MODE === 'true' ? true : false,
  },
  globalHeaders: () => [
    {
      header: 'X-KC-Wait-For-Loading-New-Content',
      value: 'true',
    },
  ],
});

// export const deliveryClient = createDeliveryClient<any>({
//   environmentId: import.meta.env.PUBLIC_KONTENT_ENVIRONMENT_ID,
//   previewApiKey: import.meta.env.KONTENT_PREVIEW_API_KEY,
//   secureApiKey: import.meta.env.KONTENT_SECURE_API_KEY,
//   defaultQueryConfig: {
//     useSecuredMode: false,
//     usePreviewMode: true,
//   },
//   globalHeaders: () => [
//     {
//       header: 'X-KC-Wait-For-Loading-New-Content',
//       value: 'true',
//     },
//   ],
// });

// gets page by slug value
export const getSinglePageBySlug = async (slug: string) => {
  const resp = await deliveryClient
    .items()
    .types(acceptedTypes)
    .collection(collection)
    .languageParameter(defaultLang)
    .equalsFilter('elements.slug', '/' + slug)
    .limitParameter(1)
    .depthParameter(10)
    .orderByDescending('system.lastModified')
    .toPromise();

  return resp?.data?.items?.[0] || null;
};

// gets products list
export const getProductsList = async () => {
  const resp = await deliveryClient
    .items()
    .type('product')
    .collection(collection)
    .languageParameter(defaultLang)
    .depthParameter(1)
    .orderByDescending('system.lastModified')
    .toPromise();

  return resp?.data?.items?.[0] || null;
};

// gets page root item by title
export const fetchSpotLightRootPage = async (name: string) => {
  const resp = await deliveryClient
    .items()
    .type('site_root')
    .collection(collection)
    .equalsFilter('elements.title', name)
    .excludeElementsParameter(['subpages', 'content'])
    .languageParameter(defaultLang)
    .limitParameter(1)
    .depthParameter(10)
    .orderByDescending('system.lastModified')
    .toPromise();
  return resp?.data?.items[0] || null;
};

export const getPages = async (contentType: string, limit?: number) => {
  const resp = await deliveryClient
    .items()
    .type(contentType)
    .collection(collection)
    .languageParameter(defaultLang)
    .limitParameter(limit || 5)
    .depthParameter(1)
    .orderByDescending('system.lastModified')
    .toPromise();

  return resp?.data?.items || [];
};

// export const getPageBySlug = async (slug: string, language: string) => {
//   console.log("slug", slug);
//   const content = await deliveryClient.item<any>("main").toPromise();
//   console.log("Items", content.data.item.elements);
// };
