import { initComponents, loadAlpine } from './alpineLoader.js';
const manual = () => {
  /**
   * Load all components
   */
  initComponents(['alpine-lazy']).then(() => {
    window.Alpine.start();
    console.log('Alpine has loaded ');
  });
};
// const dynamic = () => {
//   /**
//    * Load components in page
//    */
//   const componentsInPapge = findAlpineComponentsOnNode(document);
//   initComponents(componentsInPapge).then(() => {
//     window.Alpine.start();
//   });
// };
const main = () => {
  loadAlpine().then(() => {
    manual();
    // dynamic();
  });
};
main();
// Accept HMR as per: https://webpack.js.org/api/hot-module-replacement#accept
if (import.meta.hot) {
  // HMR code
  import.meta.hot.accept();
}
