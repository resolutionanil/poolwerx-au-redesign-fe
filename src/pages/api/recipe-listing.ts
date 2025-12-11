export const prerender = false;
import type { APIRoute } from 'astro';

import { createAlgoliaClient } from '~/utils/algolia/algoliaClient';
import { ensureTrailingSlash } from '~/utils/string/ensureTrailingSlash';

const client = createAlgoliaClient();

const searchIndex = import.meta.env.ALGOLIA_SEARCH_INDEX;

export const PUT: APIRoute = async ({ request }) => {
  try {
    const body = await request.json();
    const { searchTerm = '', page = 0, limit = 6, filters = '' } = body;

    const searchOptions = {
      query: searchTerm,
      page: page,
      hitsPerPage: limit,
      filters: filters.trim(),
    };

    const response = await client.searchSingleIndex({
      indexName: searchIndex,
      searchParams: {
        ...searchOptions,
      },
    });

    const items = response.hits.map((item: any) => {
      return {
        ...item,
        slug: ensureTrailingSlash(item.slug || ''),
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
