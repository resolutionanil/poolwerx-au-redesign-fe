import EmblaCarousel, { type EmblaCarouselType, type EmblaOptionsType } from 'embla-carousel';
import { WheelGesturesPlugin } from 'embla-carousel-wheel-gestures';
import AutoScroll from 'embla-carousel-auto-scroll';
import { addPrevNextBtnsClickHandlers } from './arrowButtons';
import { addDotBtnsAndClickHandlers } from './dotsButtons';
import { addThumbBtnsClickHandlers, addToggleThumbBtnsActive } from './thumbButton';

const defaultOptions = { active: true, align: 'start', loop: false };

export default function emblaCarousel() {
  const emblaNodes: HTMLElement[] = Array.from(document.querySelectorAll('.js-carousel-is-present'));
  emblaNodes.forEach((emblaNode: HTMLElement) => {
    if (!emblaNode.dataset.carouselConfig) {
      return;
    }
    const configData = JSON.parse(emblaNode.dataset.carouselConfig);

    if (configData && configData.loop !== undefined) {
      defaultOptions.loop = configData.loop;
    } else {
      defaultOptions.loop = true;
    }

    const OPTIONS = { ...defaultOptions, ...configData.carouselOptions };

    const viewportNode: HTMLElement | null = emblaNode.querySelector('.embla__viewport');
    if (!viewportNode) {
      return;
    }

    const plugins = [WheelGesturesPlugin()];

    // Check for marquee option
    const enableAutoScroll =
      configData && configData.enableAutoScroll !== undefined ? configData.enableAutoScroll : false;
    if (enableAutoScroll) {
      let speed = Number(configData?.speed || 0);
      if (configData.mobileSpeed && window.innerWidth < 768) {
        speed = Number(configData?.mobileSpeed || 0);
        console.log(speed);
      }
      plugins.push(
        AutoScroll({
          playOnInit: true,
          speed: speed,
          direction: configData.autoScrollDir !== undefined ? configData.autoScrollDir : 'forward',
          startDelay: 100,
          stopOnInteraction: false,
          stopOnMouseEnter: true,
        })
      );
    }

    const emblaApi: EmblaCarouselType = EmblaCarousel(viewportNode, OPTIONS, plugins);

    // Check if snaps/cards fit in the container, if yes set carousel active to false (unscrollable) else true (scrollable)
    const toggleActiveWhenScrollable = () => {
      const isScrollable = emblaApi.internalEngine().scrollSnaps.length > 1;
      emblaApi.reInit({ ...OPTIONS, active: isScrollable });
    };

    emblaApi.on('resize', toggleActiveWhenScrollable);
    toggleActiveWhenScrollable();

    const snapDisplayNode = emblaNode.querySelector('.embla__selected-snap-display');

    // Only update snap display if the element exists
    if (snapDisplayNode) {
      const updateSnapDisplay = (emblaApi: EmblaCarouselType) => {
        const selectedSnap = emblaApi.selectedScrollSnap();
        const snapCount = emblaApi.scrollSnapList().length;
        snapDisplayNode.innerHTML = `<span class="text-lg">
                  <span class="font-normal">${selectedSnap + 1} </span>
                  <span class="font-light">/ ${snapCount}</span>
                </span>`;
      };

      emblaApi.on('select', updateSnapDisplay).on('reInit', updateSnapDisplay);

      updateSnapDisplay(emblaApi);
    }

    // Check for arrows and dots options
    const enableArrows = configData && configData.enableArrows !== undefined ? configData.enableArrows : false;
    const enableDots = configData && configData.enableDots !== undefined ? configData.enableDots : false;
    const enableThumb = configData && configData.enableThumb !== undefined ? configData.enableThumb : false;

    // Options for dots and arrows
    // If arrow is enabled
    if (enableArrows) {
      const prevBtn: HTMLElement | null = emblaNode.querySelector('.embla__button--prev');
      const nextBtn: HTMLElement | null = emblaNode.querySelector('.embla__button--next');

      if (prevBtn && nextBtn) {
        const removePrevNextBtnsClickHandlers = addPrevNextBtnsClickHandlers(emblaApi, prevBtn, nextBtn);
        emblaApi.on('destroy', removePrevNextBtnsClickHandlers);
      }
    }

    if (enableDots) {
      const dotsNode: HTMLElement | null = emblaNode.querySelector('.embla__dots');

      if (dotsNode) {
        const removeDotBtnsAndClickHandlers = addDotBtnsAndClickHandlers(emblaApi, dotsNode);
        emblaApi.on('destroy', removeDotBtnsAndClickHandlers);
      }
    }

    if (enableThumb) {
      const OPTIONS_THUMBS: EmblaOptionsType = {
        containScroll: 'keepSnaps',
        dragFree: true,
        breakpoints: {
          '(min-width: 320px)': { active: true },
          '(min-width: 1024px)': { active: false },
        },
      };

      const viewportNodeThumbCarousel = <HTMLElement>document.querySelector('.embla-thumbs__viewport');

      const emblaApiThumb = EmblaCarousel(viewportNodeThumbCarousel, OPTIONS_THUMBS);
      const removeThumbBtnsClickHandlers = addThumbBtnsClickHandlers(emblaApi, emblaApiThumb);
      const removeToggleThumbBtnsActive = addToggleThumbBtnsActive(emblaApi, emblaApiThumb);

      emblaApi.on('destroy', removeThumbBtnsClickHandlers).on('destroy', removeToggleThumbBtnsActive);

      emblaApiThumb.on('destroy', removeThumbBtnsClickHandlers).on('destroy', removeToggleThumbBtnsActive);
    }

    emblaApi.on('init', () => {
      const findEmptyCarouselButton = emblaNode.querySelectorAll(
        '.embla__button--prev[disabled="disabled"]+span+.embla__button--next[disabled="disabled"]'
      );
      findEmptyCarouselButton.forEach((btn) => {
        if (btn.parentElement) {
          btn.parentElement?.classList.add('hidden');
        }
      });
      if (findEmptyCarouselButton.length === 0) {
        const wrapper = emblaNode.querySelector('.js-embla-button-wrapper');
        if (wrapper) {
          wrapper.classList.remove('hidden');
        }
      }
    });

    emblaApi.on('reInit', () => {
      const findEmptyCarouselButton = emblaNode.querySelectorAll(
        '.embla__button--prev[disabled="disabled"]+span+.embla__button--next[disabled="disabled"]'
      );
      findEmptyCarouselButton.forEach((btn) => {
        if (btn.parentElement) {
          btn.parentElement?.classList.add('hidden');
        }
      });
      if (findEmptyCarouselButton.length === 0) {
        const wrapper = emblaNode.querySelector('.js-embla-button-wrapper');
        if (wrapper) {
          wrapper.classList.remove('hidden');
        }
      }
    });

    return emblaApi;
  });
}
