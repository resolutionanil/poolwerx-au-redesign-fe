const loadFile = async function (moduleFileName: string) {
  const loader = await import(/* webpackChunkName: "[request]" */ `../../modules/${moduleFileName}.ts`);
  return loader;
};

// TODO: check for any type
const lazyLoadModule = (moduleFileName: string, timer: number, options: any) => {
  const myPromise = new Promise<void>((resolve) => {
    let loaded = false;
    const init = function () {
      // console.log(loaded);
      if (!loaded) {
        loadFile(moduleFileName).then((LoadedModule) => {
          LoadedModule.init(options).then(() => {
            // console.log('module loaded');
            setTimeout(() => {
              resolve();
            }, 50);
          });
        });
      }
      loaded = true;
    };
    function initOnEvent(event: Event) {
      // console.log('initOnEvent loaded', loaded);
      if (!loaded) {
        init();
      }
      if (event.currentTarget) {
        event.currentTarget.removeEventListener('scroll', initOnEvent);
        event.currentTarget.removeEventListener('mousemove', initOnEvent);
        event.currentTarget.removeEventListener('touchstart', initOnEvent);
      }
      // console.log(event.type, event.currentTarget);

      // event.currentTarget.removeEventListener(event.type, initOnEvent); // remove the event listener that got triggered
    }
    // console.log('loaded before addEventListener', loaded);
    if (!loaded) {
      document.addEventListener('scroll', initOnEvent);
      document.addEventListener('mousemove', initOnEvent);
      document.addEventListener('touchstart', initOnEvent);
      setTimeout(() => {
        init();
      }, timer);
      document.addEventListener(
        'DOMContentLoaded',
        () => {
          if (!loaded) {
            setTimeout(() => {
              init();
            }, timer);
          }
        },
        { once: true }
      );
    }
  });
  return myPromise;
};
export default lazyLoadModule;
