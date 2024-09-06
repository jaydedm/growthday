import { createStore } from 'zustand-x';

type ChecklistCelebrationModalStore = {
  isOpen: boolean;
};

/**
 * A local state store for checklist celebration modal.
 */
export const checklistCelebrationModalStore = createStore('checklistCelebrationModal')<ChecklistCelebrationModalStore>({
  isOpen: false,
}).extendActions((set, get) => ({
  /** Reset to default state. */
  reset: () => {
    set.isOpen(false);
  },
}));
