import { createDeliveryClient } from '@kontent-ai/delivery-sdk';
import { acceptedTypes } from '../kontent/constants.js';

const defaultLang = 'en-au';
const collection = 'imf';

const deliveryClient = createDeliveryClient({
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

export async function fetchSpotLightRootPage(name) {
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
}

export async function getAllContentItems(deliveryClient, codenames, language) {
  const contentItems = [];
  const response = await deliveryClient
    .items()
    .types(codenames)
    .collection(collection)
    .languageParameter(language)
    .limitParameter(50)
    .depthParameter(1)
    .toPromise();

  contentItems.push(...(response?.data?.items || []));

  let nextPageSkip = response?.data?.pagination?.nextPage
    ? new URL(response?.data?.pagination?.nextPage)?.searchParams?.get('skip')
    : null;

  if (nextPageSkip) {
    while (nextPageSkip) {
      const paginationResponse = await deliveryClient
        .items()
        .type(codenames)
        .collection(collection)
        .languageParameter(language)
        .skipParameter(Number(nextPageSkip))
        .limitParameter(50)
        .depthParameter(1)
        .toPromise();

      contentItems.push(...(paginationResponse?.data?.items || []));
      nextPageSkip = paginationResponse?.data?.pagination?.nextPage
        ? new URL(paginationResponse?.data?.pagination?.nextPage)?.searchParams?.get('skip')
        : null;
    }
  }

  return contentItems || [];
}

export const fetchAllFormatedPageForAlgolia = async (ignoredSlugs = []) => {
  const fetchAllPages = await getAllContentItems(deliveryClient, acceptedTypes, defaultLang);

  if (fetchAllPages.length > 0) {
    const mappedData = fetchAllPages
      .filter((page) => {
        return !ignoredSlugs.includes(page?.elements?.slug?.value);
      })
      .map((page) => {
        return {
          id: page?.system?.id || '',
          title: page?.elements?.title?.value || page?.elements?.metadata__title?.value || '',
          content: page?.elements?.metadata__description?.value || '',
          slug: page?.elements?.slug?.value || '',
          type: page?.system?.type || '',
          categories:
            page?.elements?.categories?.value?.map((category) => {
              return category?.name;
            }) || [],
          image: page?.elements?.metadata__og_image?.value?.[0]?.url || '',
          last_modified: page?.system?.lastModified,
        };
      });

    return mappedData;
  }

  return [];
};
