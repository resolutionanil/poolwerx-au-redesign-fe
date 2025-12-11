import type { AlpineComponent } from 'alpinejs';

interface PopupInstance {
  id: string;
  urgency: string;
  timestamp: number;
  component: any;
  popupId?: string; // Content system ID to track in session storage
}

const popupQueue: PopupInstance[] = [];
let popupCounter = 0;
let activePopupId: string | null = null;
let tryShowNextPopupScheduled = false;

const URGENCY_PRIORITY = {
  high: 3,
  medium: 2,
  low: 1,
} as const;

const POPUP_SESSION_STORAGE_KEY = 'a2milk_closed_popups';

// Helper to get closed popups from session storage
function getClosedPopupsFromSession(): string[] {
  try {
    const stored = sessionStorage.getItem(POPUP_SESSION_STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch (error) {
    console.error('Error reading session storage:', error);
    return [];
  }
}

// Helper to save a closed popup to session storage
function savePopupClosedToSession(popupId: string): void {
  if (!popupId) return;
  try {
    const closedPopups = getClosedPopupsFromSession();
    if (!closedPopups.includes(popupId)) {
      closedPopups.push(popupId);
      sessionStorage.setItem(POPUP_SESSION_STORAGE_KEY, JSON.stringify(closedPopups));
    }
  } catch (error) {
    console.error('Error saving to session storage:', error);
  }
}

function getUrgencyPriority(urgency: string): number {
  const normalizedUrgency = urgency?.trim().toLowerCase();
  return URGENCY_PRIORITY[normalizedUrgency as keyof typeof URGENCY_PRIORITY] ?? 1;
}

function sortQueue() {
  popupQueue.sort((a, b) => {
    const prioA = getUrgencyPriority(a.urgency);
    const prioB = getUrgencyPriority(b.urgency);

    if (prioA !== prioB) return prioB - prioA; // higher priority first
    return a.timestamp - b.timestamp; // FIFO for same priority
  });
}

function scheduleTryShowNextPopup() {
  if (tryShowNextPopupScheduled) return;
  tryShowNextPopupScheduled = true;
  Promise.resolve().then(() => {
    tryShowNextPopup();
    tryShowNextPopupScheduled = false;
  });
}

function tryShowNextPopup() {
  sortQueue();

  const closedPopupIds = getClosedPopupsFromSession();
  const availablePopups = popupQueue.filter((p) => !p.popupId || !closedPopupIds.includes(p.popupId));

  if (activePopupId) {
    const currentActive = popupQueue.find((p) => p.id === activePopupId);
    if (!currentActive || !availablePopups.includes(currentActive)) {
      if (currentActive) {
        currentActive.component.open = false;
      }
      activePopupId = null;
    }
  }

  if (!activePopupId && availablePopups.length > 0) {
    const nextPopup = availablePopups[0];
    activePopupId = nextPopup.id;
    nextPopup.component.open = true;
  }
}

type PopupState = {
  open: boolean;
  isFocusing: boolean;
  urgency: string;
  contentId: string;
  popupType: 'normal' | 'persistent' | 'strict';
};

function createPopup(initialData: PopupState) {
  const id = `popup-${popupCounter++}`;
  const { contentId, popupType } = initialData;

  const component: AlpineComponent<PopupState> & {
    init: () => void;
    toggle: () => void;
    handleCloseClick: () => void;
    handleOutsideClick: () => void;
  } = {
    ...initialData,
    open: false, // Always start closed, let the queue manage opening
    isFocusing: false,

    init() {
      if (contentId && getClosedPopupsFromSession().includes(contentId)) {
        return; // Don't initialize if already closed this session
      }

      const instance: PopupInstance = {
        id,
        urgency: this.urgency,
        timestamp: Date.now(),
        component: this,
        popupId: contentId,
      };
      popupQueue.push(instance);
      scheduleTryShowNextPopup();

      this.$watch('open', (isOpen: boolean) => {
        const isSticky = popupType === 'persistent' || popupType === 'strict';
        if (isOpen) {
          if (activePopupId !== id) {
            // This popup was opened manually, not by the queue. Close it.
            this.open = false;
            return;
          }
          if (isSticky) {
            document.body.style.overflow = 'hidden';
          }
        } else {
          if (activePopupId === id) {
            activePopupId = null;
            if (isSticky) {
              document.body.style.overflow = '';
            }
            scheduleTryShowNextPopup();
          }
        }
      });
    },

    toggle() {
      if (this.open) {
        savePopupClosedToSession(contentId);
        this.open = false;
      }
    },

    handleCloseClick() {
      if (popupType === 'strict') return;
      savePopupClosedToSession(contentId);

      // if (popupType === 'persistent') {
      //   window.location.href = '/infant-nutrition-information';
      // }
      this.open = false;
    },

    handleOutsideClick() {
      if (popupType === 'persistent' || popupType === 'strict') {
        this.isFocusing = true;
        setTimeout(() => {
          this.isFocusing = false;
        }, 300);
        return;
      }

      if (this.open) {
        savePopupClosedToSession(contentId);
        this.open = false;
      }
    },
  };

  return component;
}

document.addEventListener('alpine:initializing', () => {
  window.Alpine.data('popup', createPopup);
});

// Handle ESC key
window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && activePopupId) {
    const activeInstance = popupQueue.find((p) => p.id === activePopupId);
    if (activeInstance) {
      const { popupType, popupId } = activeInstance.component;
      if (popupType === 'strict' || popupType === 'persistent') {
        return; // Block ESC
      }
      savePopupClosedToSession(popupId);
      activeInstance.component.open = false;
    }
  }
});
