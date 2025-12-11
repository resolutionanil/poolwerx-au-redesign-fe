// ES6
import collapse from '@alpinejs/collapse';
import focus from '@alpinejs/focus';
import { initComponents, loadAlpine } from '../utils/loaders/alpineLoader';

import Alpine from 'alpinejs';

window.Alpine = Alpine;

const init = () => {
  const myPromise = new Promise(() => {
    loadAlpine().then(() => {
      /**
       * Load all components
       */
      initComponents([
        'alpine-accordion',
        'alpine-lightbox',
        'alpine-video',
        'alpine-header',
        'alpine-tooltip',
        'alpine-popup',
        'alpine-header-search',
        'alpine-search',
        'alpine-recipe-listing',
        'alpine-contact-us',
      ]).then(() => {
        window.Alpine.plugin(focus);
        window.Alpine.plugin(collapse);
        window.Alpine.start();
        console.log('Alpine has loaded ');
      });
    });
  });
  return myPromise;
};
export { init };
