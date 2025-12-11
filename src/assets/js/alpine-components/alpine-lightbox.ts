import type { AlpineComponent } from 'alpinejs';
import { extractVideoUrl } from '~/utils/string/videoUrlMatcher';

type MediaImage = {
  src: string;
  srcMobile: string;
  alt: string;
  width: number;
  height: string | number;
  widths: number[] | null;
  aspectRatio: string;
  loading: 'eager' | 'lazy';
  layout: string;
};

type Config = {
  open?: boolean;
  videoUrl: string;
  image?: MediaImage;
};

type Lightbox = AlpineComponent<{
  open: boolean;
  videoUrl: string;
  image?: MediaImage;
  init: () => void;
  openLightbox: (videoUrl?: string, image?: MediaImage) => void;
  toggle: () => void;
}>;

export function lightbox(config: Config) {
  return <Lightbox>{
    open: config?.open ? config?.open : false,
    videoUrl: config.videoUrl ? config.videoUrl : '',
    image: config?.image ? config?.image : undefined,

    init() {
      this.$watch('open', (value) => {
        const videoIframe = this?.$refs?.lightboxIframe as HTMLIFrameElement;
        const image = this?.$refs?.lightboxImage as HTMLImageElement;

        if (value && !!videoIframe && this.videoUrl) {
          image?.parentElement?.classList?.add('hidden');
          videoIframe?.parentElement?.classList.remove('hidden');

          videoIframe.src = this.videoUrl;
        } else if (value && !!image && (!!this?.image?.src || !!this?.image?.srcMobile)) {
          videoIframe?.parentElement?.classList?.add('hidden');
          image?.parentElement?.classList.remove('hidden');

          image.src = this.image?.src || this?.image?.srcMobile;
          image.alt = this.image?.alt || '';
        } else {
          videoIframe.src = '';
          image.src = '';
          image.alt = '';
        }
      });
    },

    openLightbox(videoUrl, image) {
      if (videoUrl) {
        this.image = undefined;
        const videoSrc = extractVideoUrl(videoUrl);

        if (videoSrc) {
          this.videoUrl = videoSrc;
          this.open = true;
        }
      }

      if (image) {
        this.videoUrl = '';
        this.image = image;
        this.open = true;
      }
    },
    toggle() {
      this.open = !this.open;
    },
  };
}
