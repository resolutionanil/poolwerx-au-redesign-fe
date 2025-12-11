// Import algoliasearch as a named export
import { algoliasearch } from 'algoliasearch';
import async from 'async';
// Removed unused import

// Updated to use the correct API
const clearTmpIndex = async (client) => {
  const { items } = await client.listIndices();
  for (const item of items || []) {
    if (item?.name?.includes('_tmp')) {
      await client.deleteIndex(item.name);
    }
  }
};

const push = async (stories, index) => {
  try {
    return new Promise((resolve) => {
      let total = 0;
      async.eachLimit(
        stories,
        100,
        async (story) => {
          return new Promise((resolve) => {
            index.saveObject(story).then(() => {
              console.log(`${++total} of ${stories.length} items saved !!!`);
              resolve();
            });
          });
        },
        () => {
          console.log(`All items pushed to Algolia`);
          resolve();
        }
      );
    });
  } catch (err) {
    if (err) {
      console.log('Error pushing to Algolia');
    }
  }
};

export const pushToAlgolia = async (stories, algoliaObject) => {
  // Important: make sure to use a proper way to secure your Algolia token information.
  const { ALGOLIA_APP_ID, ALGOLIA_API_ADMIN_TOKEN, ALGOLIA_INDEX_NAME } = algoliaObject;

  if (!(ALGOLIA_APP_ID && ALGOLIA_API_ADMIN_TOKEN && ALGOLIA_INDEX_NAME)) {
    console.log('Algolia Build failed please check environment variables');
    return;
  }

  console.log('Initializing Algolia client with:', {
    appId: ALGOLIA_APP_ID,
    indexName: ALGOLIA_INDEX_NAME,
  });

  // Initialize the Algolia client
  const client = algoliasearch(ALGOLIA_APP_ID, ALGOLIA_API_ADMIN_TOKEN);

  if (ALGOLIA_INDEX_NAME) {
    // Clear the index - pass an object with indexName property
    await client.clearObjects({ indexName: ALGOLIA_INDEX_NAME });

    // Push the stories to Algolia
    await push(stories, {
      saveObject: async (story) => {
        return client.saveObject({
          indexName: ALGOLIA_INDEX_NAME,
          body: story,
        });
      },
    });

    // Clear temporary indices
    await clearTmpIndex(client);
  }
};
