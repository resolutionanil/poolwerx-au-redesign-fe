const init = () => {
  const myPromise = new Promise<void>((resolve) => {
    const tables = document.querySelectorAll('.c-cms-content table');
    if (tables && tables.length > 0) {
      tables.forEach((tableItem: any) => {
        const originalElement = tableItem;
        const countTableColumn = originalElement.querySelectorAll('tr:first-child td');

        if (countTableColumn.length > 2) {
          const wrapperDiv = document.createElement('div');
          wrapperDiv.classList.add('table-wrapper');

          originalElement.parentNode.insertBefore(wrapperDiv, originalElement);
          wrapperDiv.appendChild(originalElement);
        }
      });
    }
    resolve();
  });
  return myPromise;
};
export { init };
