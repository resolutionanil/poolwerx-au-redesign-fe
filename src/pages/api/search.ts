export const prerender = false;
// import { algoliasearch } from 'algoliasearch';

import { createAlgoliaClient } from '~/utils/algolia/algoliaClient';
import { ensureTrailingSlash } from '~/utils/string/ensureTrailingSlash';
import { toTitleCase } from '~/utils/string/stringToCases';

const searchIndex = import.meta.env.ALGOLIA_SEARCH_INDEX;
// const appId = import.meta.env.ALGOLIA_APP_ID;

//* TODO: GET this from ENV variables
// const apiKey = import.meta.env.ALGOLIA_SEARCH_KEY;

// const createAlgoliaClient = () => {
//   if (!appId) {
//     throw new Error('ALGOLIA_APP_ID environment variable is missing');
//   }

//   if (!apiKey) {
//     throw new Error('ALGOLIA_SEARCH_API_KEY environment variable is missing');
//   }

//   const client = algoliasearch(appId, apiKey);
//   return client;
// };

const client = createAlgoliaClient();

export const PUT = async ({ request }) => {
  try {
    const body = await request.json();
    const { searchTerm = '', page = 0, limit = 10, filters = '', sortBy = '' } = body;
    let indexToUse = searchIndex;

    if (sortBy) {
      switch (sortBy) {
        case 'date':
          indexToUse = `${searchIndex}_date_asc`;
          break;
        case 'alphabetical':
          indexToUse = `${searchIndex}_title_asc`;
          break;
        default:
          indexToUse = searchIndex;
      }
    }

    const searchOptions = {
      query: searchTerm,
      page: page,
      hitsPerPage: limit,
      filters: filters.trim(),
    };

    const response = await client.searchSingleIndex({
      indexName: indexToUse,
      searchParams: {
        ...searchOptions,
      },
    });

    const items = response.hits.map((item: any) => {
      return {
        id: item?.objectID,
        title: item.title,
        content: item.content,
        slug: ensureTrailingSlash(item.slug),
        type: toTitleCase(item.type),
      };
    });

    const result = {
      success: true,
      data: {
        items,
        totalResults: response.nbHits,
        totalPages: response.nbPages,
      },
    };

    return new Response(JSON.stringify(result), {
      status: 200,
      headers: {
        'Content-Type': 'application/json',
      },
    });
  } catch (error: any) {
    const errorResult = {
      success: false,
      error: error.message || 'Search failed',
    };

    return new Response(JSON.stringify(errorResult), {
      status: 500,
      headers: {
        'Content-Type': 'application/json',
      },
    });
  }
};
