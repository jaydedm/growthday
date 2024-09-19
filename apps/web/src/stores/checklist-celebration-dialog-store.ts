import { createStore } from 'zustand-x';

type ChecklistCelebrationDialogStore = {
  isOpen: boolean;
};

/**
 * A local state store for checklist celebration dialog.
 */
export const checklistCelebrationDialogStore = createStore('checklistCelebrationDialog')<ChecklistCelebrationDialogStore>({
  isOpen: false,
}).extendActions((set, get) => ({
  /** Reset to default state. */
  reset: () => {
    set.isOpen(false);
  },
}));
