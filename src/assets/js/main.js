import KontentSmartLink from '@kontent-ai/smart-link';

import lazyLoadModule from './utils/loaders/moduleLoader.js';
import emblaCarousel from './carousel';

const environmentId = import.meta.env.PUBLIC_KONTENT_ENVIRONMENT_ID;
const language = 'en-au';

// KONTENT SMART LINK START
KontentSmartLink.initialize({
  debug: false,
  defaultDataAttributes: {
    projectId: `${environmentId}`,
    languageCodename: language,
    forceWebSpotlightMode: true,
  },
  queryParam: 'preview',
});
// KONTENT SMART LINK END

emblaCarousel();

document.querySelector('html').classList.remove('no-js');
document.querySelector('html').classList.add('js');

document.addEventListener('DOMContentLoaded', function () {
  lazyLoadModule('alpineComponents', 3000).then(() => {
    console.log('alpineComponents has been loaded');
  });

  lazyLoadModule('lazyLoadImages', 10).then(() => {
    console.log('lazyLoadImages has been loaded');
  });

  lazyLoadModule('addTableWrapper', 10).then(() => {
    console.log('table wrapper has been loaded');
  });
});

// Accept HMR as per: https://vitejs.dev/guide/api-hmr.html
if (import.meta.hot) {
  // HMR code
  import.meta.hot.accept();
}
