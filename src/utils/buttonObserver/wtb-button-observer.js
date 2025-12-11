(function () {
  'use strict';

  const CONFIG = {
    selector: '.ps-widget[ps-widget-type="lightbox"]',
    enabledClass: 'ps-enabled',
  };

  function initButton(button) {
    // all the initial styles of the button are captured so the style change by the widget can be overridden
    const computedStyles = window.getComputedStyle(button);
    const initialStyles = {
      fontSize: computedStyles.fontSize,
      lineHeight: computedStyles.lineHeight,
      fontWeight: computedStyles.fontWeight,
      fontFamily: computedStyles.fontFamily,
      letterSpacing: computedStyles.letterSpacing,
      textTransform: computedStyles.textTransform,
      padding: computedStyles.padding,
      paddingTop: computedStyles.paddingTop,
      paddingRight: computedStyles.paddingRight,
      paddingBottom: computedStyles.paddingBottom,
      paddingLeft: computedStyles.paddingLeft,
    };

    const originalHTML = button.innerHTML;

    // Applying initial styles with !important to override widget styles
    function applyLockedStyles() {
      button.style.setProperty('font-size', initialStyles.fontSize, 'important');
      button.style.setProperty('line-height', initialStyles.lineHeight, 'important');
      button.style.setProperty('font-weight', initialStyles.fontWeight, 'important');
      button.style.setProperty('font-family', initialStyles.fontFamily, 'important');
      button.style.setProperty('letter-spacing', initialStyles.letterSpacing, 'important');
      button.style.setProperty('text-transform', initialStyles.textTransform, 'important');
      button.style.setProperty('padding', initialStyles.padding, 'important');
    }

    // applying the initial styles immediately
    applyLockedStyles();

    // Checking if already the button has ps-enabled class
    if (button.classList.contains(CONFIG.enabledClass)) {
      return;
    }

    // Disabling the button clicking until loaded
    button.style.pointerEvents = 'none';
    let isLocked = true;

    // Watching for changes
    const observer = new MutationObserver((mutations) => {
      // Checking if ps-enabled class was added
      const hasEnabledClass = button.classList.contains(CONFIG.enabledClass);

      if (hasEnabledClass && isLocked) {
        // Unlock: widget is ready
        isLocked = false;
        button.style.pointerEvents = 'auto';
        // Keep styles locked even after enabling
        applyLockedStyles();
        observer.disconnect();
        return;
      }

      // If still locked, revert content changes and re-apply styles
      if (isLocked) {
        let needsRevert = false;

        for (const mutation of mutations) {
          if (mutation.type === 'childList' || mutation.type === 'characterData') {
            needsRevert = true;
            break;
          }
        }

        if (needsRevert) {
          observer.disconnect();
          button.innerHTML = originalHTML;
          applyLockedStyles();

          observer.observe(button, {
            attributes: true,
            childList: true,
            subtree: true,
            characterData: true,
          });
        } else {
          applyLockedStyles();
        }
      }
    });

    observer.observe(button, {
      attributes: true,
      childList: true,
      subtree: true,
      characterData: true,
    });

    const styleEnforcer = setInterval(() => {
      if (!isLocked) {
        clearInterval(styleEnforcer);
        return;
      }
      applyLockedStyles();
    }, 100);
  }

  function init() {
    const buttons = document.querySelectorAll(CONFIG.selector);
    buttons.forEach(initButton);
  }

  // Initialize when DOM is ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
