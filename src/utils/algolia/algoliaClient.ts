import { ALGOLIA_APP_ID, ALGOLIA_SEARCH_KEY } from 'astro:env/server';

import { algoliasearch } from 'algoliasearch';

const appId = ALGOLIA_APP_ID;
const apiKey = ALGOLIA_SEARCH_KEY;

export const createAlgoliaClient = () => {
  if (!appId) {
    throw new Error('ALGOLIA_APP_ID environment variable is missing');
  }

  if (!apiKey) {
    throw new Error('ALGOLIA_SEARCH_API_KEY environment variable is missing');
  }

  const client = algoliasearch(appId, apiKey);
  return client;
};
