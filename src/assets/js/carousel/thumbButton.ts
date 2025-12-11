import { type EmblaCarouselType } from 'embla-carousel';

// =====================================================
// EXISTING FUNCTIONS (PRESERVED)
// =====================================================

export const addThumbBtnsClickHandlers = (
  emblaApiMain: EmblaCarouselType,
  emblaApiThumb: EmblaCarouselType
): (() => void) => {
  const slidesThumbs = emblaApiThumb.slideNodes();

  const scrollToIndex = slidesThumbs.map((_, index) => (): void => emblaApiMain.scrollTo(index));

  slidesThumbs.forEach((slideNode, index) => {
    slideNode.addEventListener('click', scrollToIndex[index], false);
  });

  return (): void => {
    slidesThumbs.forEach((slideNode, index) => {
      slideNode.removeEventListener('click', scrollToIndex[index], false);
    });
  };
};

export const addToggleThumbBtnsActive = (
  emblaApiMain: EmblaCarouselType,
  emblaApiThumb: EmblaCarouselType
): (() => void) => {
  const slidesThumbs = emblaApiThumb.slideNodes();

  const toggleThumbBtnsState = (): void => {
    emblaApiThumb.scrollTo(emblaApiMain.selectedScrollSnap());
    const previous = emblaApiMain.previousScrollSnap();
    const selected = emblaApiMain.selectedScrollSnap();
    slidesThumbs[previous].classList.remove('embla-thumbs__slide--selected');
    slidesThumbs[selected].classList.add('embla-thumbs__slide--selected');
  };

  emblaApiMain.on('select', toggleThumbBtnsState);
  emblaApiThumb.on('init', toggleThumbBtnsState);

  return (): void => {
    const selected = emblaApiMain.selectedScrollSnap();
    slidesThumbs[selected].classList.remove('embla-thumbs__slide--selected');
  };
};

// =====================================================
// PRODUCT CAROUSEL THUMBNAIL
// =====================================================

interface ProductCarouselThumbnailSync {
  destroy: () => void;
}

const initProductCarouselThumbnails = (): ProductCarouselThumbnailSync | null => {
  // Only run for product carousels with thumbnails
  const mainCarouselContainer = document.querySelector('.js-carousel-with-thumbs');
  const thumbCarouselContainer = document.querySelector('.js-carousel-thumbs');

  if (!mainCarouselContainer || !thumbCarouselContainer) {
    return null; // Exit if not a product carousel with thumbnails
  }

  // Get elements
  const thumbViewport = thumbCarouselContainer.querySelector('.embla-thumbs__viewport') as HTMLElement;
  const thumbContainer = thumbCarouselContainer.querySelector('.embla-thumbs__container') as HTMLElement;
  const thumbSlides = thumbCarouselContainer.querySelectorAll('.embla-thumbs__slide');
  const slideCounter = mainCarouselContainer.querySelector('.embla__selected-snap-display');
  const prevButton = mainCarouselContainer.querySelector('.dynamic-prev, .embla__button--prev') as HTMLElement;
  const nextButton = mainCarouselContainer.querySelector('.dynamic-next, .embla__button--next') as HTMLElement;

  if (!thumbViewport || !thumbContainer || !thumbSlides.length || !slideCounter) {
    console.warn('Missing required elements for thumbnail sync');
    return null;
  }

  let currentThumbIndex = 0;
  let isAnimating = false;
  let rafId: number | null = null;

  const isMobile = () => {
    return window.innerWidth < 768 || 'ontouchstart' in window || navigator.maxTouchPoints > 0;
  };

  const easeOutCubic = (t: number): number => {
    return 1 - Math.pow(1 - t, 3);
  };

  const getThumbScrollInfo = () => {
    const viewportWidth = thumbViewport.offsetWidth;
    const firstSlide = thumbSlides[0] as HTMLElement;
    const slideWidth = firstSlide.offsetWidth;
    const computedStyle = window.getComputedStyle(thumbContainer);
    const gap = parseInt(computedStyle.gap) || 16;

    // Adjust gap for mobile for better spacing
    const adjustedGap = isMobile() ? Math.max(gap, 12) : gap;
    const totalSlideWidth = slideWidth + adjustedGap;
    const visibleSlides = Math.floor(viewportWidth / totalSlideWidth);

    return {
      viewportWidth,
      slideWidth,
      gap: adjustedGap,
      totalSlideWidth,
      visibleSlides,
      totalSlides: thumbSlides.length,
    };
  };

  const animatedScrollTo = (targetScrollLeft: number, duration: number = 300) => {
    if (isAnimating) {
      if (rafId) cancelAnimationFrame(rafId);
    }

    isAnimating = true;
    const startTime = performance.now();
    const currentTransform = thumbContainer.style.transform;
    const currentMatch = currentTransform.match(/translate3d\((-?\d+\.?\d*)px/);
    const startScrollLeft = currentMatch ? Math.abs(parseFloat(currentMatch[1])) : 0;
    const scrollDistance = targetScrollLeft - startScrollLeft;

    const adjustedDuration = isMobile() ? Math.min(duration, 250) : duration;

    const animate = (currentTime: number) => {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / adjustedDuration, 1);
      const easedProgress = easeOutCubic(progress);
      const currentScrollLeft = startScrollLeft + scrollDistance * easedProgress;

      thumbContainer.style.transform = `translate3d(-${currentScrollLeft}px, 0, 0)`;

      if (progress < 1) {
        rafId = requestAnimationFrame(animate);
      } else {
        isAnimating = false;
        rafId = null;
      }
    };

    rafId = requestAnimationFrame(animate);
  };

  const scrollThumbnailsToIndex = (targetIndex: number) => {
    if (targetIndex < 0 || targetIndex >= thumbSlides.length) return;

    const { totalSlideWidth, visibleSlides, totalSlides } = getThumbScrollInfo();
    let scrollIndex = 0;

    if (isMobile()) {
      if (totalSlides <= visibleSlides) {
        scrollIndex = 0;
      } else if (targetIndex === 0) {
        scrollIndex = 0;
      } else if (targetIndex === totalSlides - 1) {
        scrollIndex = Math.max(0, totalSlides - visibleSlides);
      } else {
        const centerPosition = targetIndex - Math.floor(visibleSlides / 2);
        scrollIndex = Math.max(0, Math.min(centerPosition, totalSlides - visibleSlides));
      }
    } else {
      if (targetIndex < visibleSlides) {
        scrollIndex = 0;
      } else if (targetIndex >= totalSlides - visibleSlides) {
        scrollIndex = Math.max(0, totalSlides - visibleSlides);
      } else {
        scrollIndex = targetIndex - Math.floor(visibleSlides / 2);
      }
    }

    const targetScrollLeft = Math.max(0, scrollIndex * totalSlideWidth);

    animatedScrollTo(targetScrollLeft, isMobile() ? 200 : 300);
  };

  const updateActiveThumbnail = (activeIndex: number) => {
    thumbSlides.forEach((slide, index) => {
      const slideElement = slide as HTMLElement;
      const button = slideElement.querySelector('.embla-thumbs__slide__button') as HTMLElement;
      const numberElement = slideElement.querySelector('.embla-thumbs__slide__number') as HTMLElement;

      slideElement.classList.remove('embla-thumbs__slide--selected');

      if (button && numberElement) {
        if (index != activeIndex) {
          numberElement.style.borderColor = 'transparent';
          numberElement.style.borderWidth = '2px';
          numberElement.style.transform = 'scale(1)';
        }
      }
    });

    if (thumbSlides[activeIndex]) {
      thumbSlides[activeIndex].classList.add('embla-thumbs__slide--selected');
    }

    requestAnimationFrame(() => {
      scrollThumbnailsToIndex(activeIndex);
    });

    currentThumbIndex = activeIndex;
  };

  const getCurrentSlideIndex = (): number => {
    if (!slideCounter || !slideCounter.textContent) return 0;

    const counterText = slideCounter.textContent.trim();
    const match = counterText.match(/(\d+)\s*\/\s*\d+/);

    if (match) {
      return Math.max(0, parseInt(match[1]) - 1);
    }

    return 0;
  };

  const navigateToSlide = (targetIndex: number) => {
    const currentIndex = getCurrentSlideIndex();

    if (targetIndex === currentIndex) return;

    const clicksNeeded = Math.abs(targetIndex - currentIndex);
    const buttonToClick = targetIndex > currentIndex ? nextButton : prevButton;

    if (!buttonToClick) return;

    const clickDelay = isMobile() ? 30 : 50;

    for (let i = 0; i < clicksNeeded; i++) {
      setTimeout(() => {
        if (buttonToClick && !buttonToClick.disabled) {
          buttonToClick.click();
        }
      }, i * clickDelay);
    }
  };

  const handleThumbnailClick = (event: Event) => {
    event.preventDefault();
    event.stopPropagation();

    const button = event.currentTarget as HTMLElement;
    const thumbIndex = parseInt(button.getAttribute('data-thumb-index') || '0');

    // Add touch feedback for mobile
    if (isMobile()) {
      button.style.transform = 'scale(0.95)';
      setTimeout(() => {
        button.style.transform = '';
      }, 150);
    }

    navigateToSlide(thumbIndex);
    updateActiveThumbnail(thumbIndex);
  };

  thumbSlides.forEach((slide, index) => {
    const button = slide.querySelector('.embla-thumbs__slide__button') as HTMLElement;
    if (button) {
      button.setAttribute('data-thumb-index', index.toString());

      // Add touch-friendly styling
      if (isMobile()) {
        button.style.touchAction = 'manipulation';
        button.style.userSelect = 'none';
        button.style.webkitTapHighlightColor = 'transparent';
      }

      button.addEventListener('click', handleThumbnailClick);

      if (isMobile()) {
        let touchStartY = 0;

        button.addEventListener('touchstart', (e) => {
          touchStartY = e.touches[0].clientY;
          button.style.transform = 'scale(0.95)';
        });

        button.addEventListener('touchend', () => {
          button.style.transform = '';
        });

        button.addEventListener('touchmove', (e) => {
          const touchY = e.touches[0].clientY;
          if (Math.abs(touchY - touchStartY) > 10) {
            button.style.transform = '';
          }
        });
      }
    }
  });

  let mutationObserver: MutationObserver | null = null;
  let mutationTimeout: NodeJS.Timeout;

  if (slideCounter) {
    mutationObserver = new MutationObserver((mutations) => {
      clearTimeout(mutationTimeout);
      mutationTimeout = setTimeout(() => {
        mutations.forEach((mutation) => {
          if (mutation.type === 'childList' || mutation.type === 'characterData') {
            const newIndex = getCurrentSlideIndex();
            if (newIndex !== currentThumbIndex) {
              updateActiveThumbnail(newIndex);
            }
          }
        });
      }, 10); // Small delay to batch mutations
    });

    mutationObserver.observe(slideCounter, {
      childList: true,
      subtree: true,
      characterData: true,
    });
  }

  let navClickTimeout: NodeJS.Timeout;
  const handleNavClick = () => {
    clearTimeout(navClickTimeout);
    navClickTimeout = setTimeout(
      () => {
        const newIndex = getCurrentSlideIndex();
        if (newIndex !== currentThumbIndex) {
          updateActiveThumbnail(newIndex);
        }
      },
      isMobile() ? 30 : 50
    );
  };

  if (prevButton) prevButton.addEventListener('click', handleNavClick);
  if (nextButton) nextButton.addEventListener('click', handleNavClick);

  let resizeTimeout: NodeJS.Timeout;
  const handleResize = () => {
    clearTimeout(resizeTimeout);
    resizeTimeout = setTimeout(
      () => {
        requestAnimationFrame(() => {
          scrollThumbnailsToIndex(currentThumbIndex);
        });
      },
      isMobile() ? 100 : 250
    );
  };

  window.addEventListener('resize', handleResize);

  if (isMobile()) {
    window.addEventListener('orientationchange', () => {
      setTimeout(() => {
        handleResize();
      }, 300); // Wait for orientation change to complete
    });
  }

  thumbContainer.style.transition = 'transform 300ms cubic-bezier(0.25, 0.46, 0.45, 0.94)';
  thumbContainer.style.willChange = 'transform';

  updateActiveThumbnail(0);

  // Return cleanup function
  return {
    destroy: () => {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }

      // Clear timeouts
      clearTimeout(mutationTimeout);
      clearTimeout(navClickTimeout);
      clearTimeout(resizeTimeout);

      thumbSlides.forEach((slide) => {
        const button = slide.querySelector('.embla-thumbs__slide__button');
        if (button) {
          button.removeEventListener('click', handleThumbnailClick);

          if (isMobile()) {
            button.removeEventListener('touchstart', () => {});
            button.removeEventListener('touchend', () => {});
            button.removeEventListener('touchmove', () => {});
          }
        }
      });

      if (prevButton) prevButton.removeEventListener('click', handleNavClick);
      if (nextButton) nextButton.removeEventListener('click', handleNavClick);
      window.removeEventListener('resize', handleResize);

      if (isMobile()) {
        window.removeEventListener('orientationchange', handleResize);
      }

      if (mutationObserver) {
        mutationObserver.disconnect();
      }

      isAnimating = false;
    },
  };
};

// =====================================================
// AUTO-INITIALIZATION
// =====================================================

// Initialize when DOM is loaded
let thumbnailSync: ProductCarouselThumbnailSync | null = null;

const initThumbnails = () => {
  // Clean up existing instance
  if (thumbnailSync) {
    thumbnailSync.destroy();
  }

  // Initialize new instance
  thumbnailSync = initProductCarouselThumbnails();
};

// Auto-initialize with better timing
if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initThumbnails);
  } else {
    // DOM is already loaded, initialize immediately but with a small delay
    // to ensure all other scripts have loaded
    requestAnimationFrame(() => {
      setTimeout(initThumbnails, 50);
    });
  }
}

// Export for manual initialization if needed
export const initializeProductCarouselThumbnails = initProductCarouselThumbnails;

// Make it globally available for dynamic content
if (typeof window !== 'undefined') {
  (window as any).initializeProductCarouselThumbnails = initProductCarouselThumbnails;
}
