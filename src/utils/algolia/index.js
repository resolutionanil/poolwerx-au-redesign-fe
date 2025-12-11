// Load environment variables from .env file

import { fetchAllFormatedPageForAlgolia, fetchSpotLightRootPage } from './fetchAllPagesFromKontent.js';
import { pushToAlgolia } from './publishDataToAlgolia.js';

//* TODO: Update from Algolia
// Configuration
const algoliaObject = {
  ALGOLIA_APP_ID: import.meta.env.ALGOLIA_APP_ID,
  ALGOLIA_API_ADMIN_TOKEN: import.meta.env.ALGOLIA_SEARCH_KEY,
  ALGOLIA_INDEX_NAME: import.meta.env.ALGOLIA_SEARCH_INDEX,
};

const siteRoot = 'A2 Milk Root';

// Main handler function
export async function handler() {
  try {
    console.log('===== FETCHING SITE CONFIG FROM KONTENT FOR FETCHING IGNORED SLUGS =====');
    const siteConfig = await fetchSpotLightRootPage(siteRoot);
    console.log('Site Config Ignored Slugs', siteConfig?.elements?.ignored_slugs_for_search?.value?.split(',') || []);
    const ignoredSlugs = siteConfig?.elements?.ignored_slugs_for_search?.value?.split(',') || [];
    console.log('===== FETCHING COMPLETE FOR SITE CONFIG =====');
    console.log('===== FETCHING ALL PAGES FROM KONTENT =====');
    const formattedData = await fetchAllFormatedPageForAlgolia(ignoredSlugs);
    console.log('===== FETCHING ALL PAGES COMPLETED =====');
    console.log('===== PROCESSING ALGOLIA INDEX PUSH =====');
    await pushToAlgolia(formattedData, algoliaObject);
    console.log('===== ALGOLIA INDEX PUSH COMPLETE =====');
    return true;
  } catch (e) {
    console.error('Error Pushing data to algolia', e);
    return false;
  }
}

// Execute the main function
console.log('===== STARTING ALGOLIA PUSH =====');
handler().catch((err) => {
  console.error(err);
  process.exit(1);
});
