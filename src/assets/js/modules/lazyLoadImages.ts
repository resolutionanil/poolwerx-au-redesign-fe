// import { doc } from 'prettier';
import LazyLoad from 'vanilla-lazyload';
const init = () => {
  const myPromise = new Promise<void>((resolve) => {
    // LAZYLOAD images
    new LazyLoad({
      // use_native: true,
      elements_selector: '.js-lazy-media',
    });
    resolve();
  });
  return myPromise;
};

const updateLazyImages = () => {
  const myPromise = new Promise<void>((resolve) => {
    // LAZYLOAD images
    new LazyLoad({
      // use_native: true,
      elements_selector: '.js-lazy-media:not(.loaded)',
    });
    resolve();
  });
  return myPromise;
};
export { init, updateLazyImages };
