import type { AlpineComponent } from 'alpinejs';

type Config = {
  tooltipWidthValue?: number;
  displayToolTipOnLeft?: boolean;
};

type Tooltip = AlpineComponent<{
  tooltipOpen: boolean;
  tooltipWidth: number;
  showTooltipOnLeft: boolean;
  isDesktop: boolean;
  toggleTooltip: () => void;
  calculateTooltipPosition: () => void;
  recalcTooltipPosition: () => void;
  hideOnclickoutside: () => void;
}>;

export function Tooltip(config: Config) {
  return <Tooltip>{
    tooltipOpen: false,
    tooltipWidth: config?.tooltipWidthValue ? config.tooltipWidthValue : 314,
    showTooltipOnLeft: config?.displayToolTipOnLeft ? config.displayToolTipOnLeft : false,
    isDesktop: window.innerWidth >= 1024,

    init() {
      this.tooltipOpen = this.isDesktop ? true : false;
    },

    toggleTooltip() {
      if (!this.isDesktop) {
        this.tooltipOpen = !this.tooltipOpen;

        if (this.tooltipOpen) {
          this.calculateTooltipPosition();
        }
      }
    },

    hideOnclickoutside() {
      if (!this.isDesktop) {
        this.tooltipOpen = false;
      }
    },

    calculateTooltipPosition() {
      const windowSize = document.documentElement.clientWidth - 5;
      const tooltipButton = this.$el;
      const tooltipContent = this.$refs.tooltipContent;

      const buttonLeftPoisition = this.showTooltipOnLeft
        ? tooltipButton?.getBoundingClientRect().left
        : tooltipButton?.getBoundingClientRect().left + tooltipButton?.getBoundingClientRect().width / 2;

      const toolTipEndPosition = this.showTooltipOnLeft
        ? this.tooltipWidth + buttonLeftPoisition
        : buttonLeftPoisition + this.tooltipWidth / 2;
      const toolTipStartPosition = this.showTooltipOnLeft
        ? this.tooltipWidth + buttonLeftPoisition - this.tooltipWidth
        : buttonLeftPoisition + this.tooltipWidth / 2 - (this.tooltipWidth + 10);

      if (toolTipEndPosition > windowSize) {
        const negativeMargin = this.showTooltipOnLeft
          ? windowSize - toolTipEndPosition + 'px'
          : (windowSize - toolTipEndPosition) / 2 + 'px';
        tooltipContent.style.left = !this.showTooltipOnLeft ? 'calc(50% + ' + negativeMargin + ')' : negativeMargin;
      }

      if (toolTipStartPosition < 0) {
        tooltipContent.style.left = 'calc(50% - ' + toolTipStartPosition + 'px)';
      }
    },

    recalcTooltipPosition() {
      if (this.isDesktop) {
        this.calculateTooltipPosition();
      }
    },

    checkwindowResize() {
      this.isDesktop = window.innerWidth >= 1024;
      if (this.isDesktop) {
        this.tooltipOpen = true;
      } else {
        this.tooltipOpen = false;
      }
    },
  };
}
